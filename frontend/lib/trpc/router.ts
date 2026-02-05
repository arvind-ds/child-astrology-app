import { z } from 'zod'
import { createTRPCRouter, publicProcedure, protectedProcedure } from './init'
import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

export const appRouter = createTRPCRouter({
  // Children
  children: createTRPCRouter({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await ctx.prisma.child.findMany({
        where: { userId: ctx.userId },
        include: {
          chartData: true,
        },
        orderBy: { createdAt: 'desc' },
      })
    }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1),
          birthDatetime: z.date(),
          birthCity: z.string(),
          birthLatitude: z.number(),
          birthLongitude: z.number(),
          birthTimezone: z.string(),
          hasExactTime: z.boolean(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const child = await ctx.prisma.child.create({
          data: {
            ...input,
            userId: ctx.userId,
          },
        })

        // Trigger chart calculation
        await fetch(`${process.env.ASTRO_SERVICE_URL}/calculate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            childId: child.id,
            birthDatetime: child.birthDatetime.toISOString(),
            birthLatitude: child.birthLatitude,
            birthLongitude: child.birthLongitude,
            birthTimezone: child.birthTimezone,
          }),
        }).then(async (res) => {
          const chartData = await res.json()
          
          await ctx.prisma.chartData.create({
            data: {
              childId: child.id,
              rawPositions: chartData.planets,
              houses: chartData.houses,
              aspects: chartData.aspects,
              risingSign: chartData.rising_sign,
            },
          })
        })

        return child
      }),

    getById: protectedProcedure
      .input(z.string())
      .query(async ({ ctx, input }) => {
        const child = await ctx.prisma.child.findUnique({
          where: { id: input },
          include: {
            chartData: true,
            interpretations: true,
          },
        })

        if (!child || child.userId !== ctx.userId) {
          throw new Error('Child not found')
        }

        return child
      }),
  }),

  // Interpretations
  interpretations: createTRPCRouter({
    generate: protectedProcedure
      .input(
        z.object({
          childId: z.string(),
          category: z.enum(['learning', 'emotional', 'behavioral', 'cognitive']),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const child = await ctx.prisma.child.findUnique({
          where: { id: input.childId },
          include: { chartData: true },
        })

        if (!child || child.userId !== ctx.userId) {
          throw new Error('Child not found')
        }

        if (!child.chartData) {
          throw new Error('Chart data not available')
        }

        // Determine age phase
        const age = Math.floor(
          (Date.now() - child.birthDatetime.getTime()) / (365.25 * 24 * 60 * 60 * 1000)
        )
        const agePhase =
          age <= 5 ? 'early_childhood' :
          age <= 11 ? 'primary_years' :
          age <= 13 ? 'preteen' : 'teen'

        // Check cache
        const cached = await ctx.prisma.interpretation.findFirst({
          where: {
            childId: input.childId,
            category: input.category,
            agePhase,
          },
        })

        if (cached) {
          return cached
        }

        // Generate with Claude
        const prompt = generatePrompt(input.category, child, age)
        
        const response = await anthropic.messages.create({
          model: 'claude-sonnet-4-5-20250929',
          max_tokens: 1500,
          messages: [{ role: 'user', content: prompt }],
        })

        const content = response.content[0]
        if (content.type !== 'text') {
          throw new Error('Unexpected response format')
        }

        const parsedContent = JSON.parse(content.text)

        // Save interpretation
        const interpretation = await ctx.prisma.interpretation.create({
          data: {
            childId: input.childId,
            category: input.category,
            agePhase,
            content: parsedContent,
            tokenCount: response.usage.input_tokens + response.usage.output_tokens,
          },
        })

        return interpretation
      }),

    getForChild: protectedProcedure
      .input(z.string())
      .query(async ({ ctx, input }) => {
        return await ctx.prisma.interpretation.findMany({
          where: { childId: input },
          orderBy: { generatedAt: 'desc' },
        })
      }),
  }),
})

function generatePrompt(category: string, child: any, age: number): string {
  const chartData = child.chartData.rawPositions
  
  const basePrompt = `You are a child development specialist interpreting astrological patterns.

CONTEXT:
- Child's name: ${child.name}
- Current age: ${age}
- Birth chart: ${JSON.stringify(chartData, null, 2)}

YOUR ROLE:
Translate astrological patterns into practical developmental insights for parents.

TONE:
- Warm, evidence-informed, practical
- Avoid: mystical language, fortune-telling, superstition
- Frame as tendencies, not determinism

OUTPUT FORMAT (JSON):
{
  "primary_insight": "1-2 sentence summary",
  "strengths": ["specific strength 1", "strength 2", "strength 3"],
  "support_strategies": [
    {
      "strategy": "Clear action",
      "example": "Concrete scenario",
      "why": "Brief explanation"
    }
  ],
  "watch_for": ["potential challenge 1", "challenge 2"],
  "age_specific_note": "Guidance for age ${age}"
}
`

  const categoryPrompts = {
    learning: `
Focus on cognitive processing and learning preferences:
- Visual vs auditory vs kinesthetic
- Independent vs guided learning
- Structured vs exploratory approaches
- Attention patterns

Base interpretation on Mercury, 3rd house, and Saturn placements.`,
    
    emotional: `
Focus on emotional development:
- Emotional expression style
- Regulation capacity
- Attachment patterns
- Stress responses

Base interpretation on Moon, Venus, 4th house, and water sign placements.`,
    
    behavioral: `
Focus on behavioral patterns:
- Energy levels and activity needs
- Social interaction style
- Discipline responses
- Motivation triggers

Base interpretation on Mars, Sun, and 1st house placements.`,
    
    cognitive: `
Focus on cognitive strengths:
- Problem-solving style
- Creative vs analytical thinking
- Information processing speed
- Areas of natural talent

Base interpretation on Mercury, Jupiter, and air sign placements.`,
  }

  return basePrompt + categoryPrompts[category as keyof typeof categoryPrompts]
}

export type AppRouter = typeof appRouter
