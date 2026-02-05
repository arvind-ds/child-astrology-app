'use client'

import { useParams } from 'next/navigation'
import { trpc } from '@/lib/trpc/client'
import Link from 'next/link'
import { ArrowLeft, Sparkles } from 'lucide-react'
import { useState } from 'react'

export default function ChildDetailPage() {
  const params = useParams()
  const childId = params.id as string
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const { data: child, isLoading } = trpc.children.getById.useQuery(childId)
  const generateInsight = trpc.interpretations.generate.useMutation()

  const handleGenerateInsight = async (category: 'learning' | 'emotional' | 'behavioral' | 'cognitive') => {
    setSelectedCategory(category)
    await generateInsight.mutateAsync({ childId, category })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  if (!child) {
    return <div>Child not found</div>
  }

  const age = Math.floor(
    (Date.now() - new Date(child.birthDatetime).getTime()) / (365.25 * 24 * 60 * 60 * 1000)
  )

  const categories = [
    { id: 'learning', name: 'Learning & School', icon: '📚' },
    { id: 'emotional', name: 'Emotional Development', icon: '❤️' },
    { id: 'behavioral', name: 'Behavioral Patterns', icon: '🎯' },
    { id: 'cognitive', name: 'Cognitive Strengths', icon: '🧠' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <ArrowLeft className="h-5 w-5" />
            Back to Dashboard
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Child Info */}
        <div className="card mb-8">
          <h1 className="text-3xl font-bold mb-2">{child.name}</h1>
          <div className="text-gray-600 space-y-1">
            <p>Age: {age} years old</p>
            <p>Born: {new Date(child.birthDatetime).toLocaleString()}</p>
            <p>Location: {child.birthCity}</p>
            {child.chartData && (
              <p className="text-primary-600 font-medium">
                Rising Sign: {child.chartData.risingSign}
              </p>
            )}
          </div>
        </div>

        {/* Chart Data */}
        {child.chartData && (
          <div className="card mb-8">
            <h2 className="text-2xl font-semibold mb-4">Birth Chart</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-3">Planetary Positions</h3>
                <div className="space-y-2">
                  {Object.entries(child.chartData.rawPositions as any).map(([planet, data]: [string, any]) => (
                    <div key={planet} className="flex justify-between text-sm">
                      <span className="font-medium">{planet}:</span>
                      <span className="text-gray-600">
                        {data.sign} {Math.floor(data.degree)}°
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-3">Houses</h3>
                <div className="space-y-2">
                  {Object.entries(child.chartData.houses as any).slice(0, 6).map(([house, data]: [string, any]) => (
                    <div key={house} className="flex justify-between text-sm">
                      <span className="font-medium">House {house}:</span>
                      <span className="text-gray-600">{data.sign}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Insights */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Developmental Insights</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {categories.map((category) => {
              const interpretation = child.interpretations?.find(
                (i) => i.category === category.id
              )

              return (
                <div key={category.id} className="card">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="text-2xl mb-2">{category.icon}</div>
                      <h3 className="text-lg font-semibold">{category.name}</h3>
                    </div>
                    {!interpretation && (
                      <button
                        onClick={() => handleGenerateInsight(category.id as any)}
                        disabled={generateInsight.isPending && selectedCategory === category.id}
                        className="btn-primary text-sm px-4 py-2"
                      >
                        {generateInsight.isPending && selectedCategory === category.id ? (
                          <span className="flex items-center gap-2">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            Generating...
                          </span>
                        ) : (
                          <span className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4" />
                            Generate
                          </span>
                        )}
                      </button>
                    )}
                  </div>

                  {interpretation && (
                    <div className="space-y-3">
                      <p className="text-gray-700">{interpretation.content.primary_insight}</p>
                      
                      <div>
                        <h4 className="font-semibold text-sm mb-2">Strengths:</h4>
                        <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                          {interpretation.content.strengths.map((strength: string, i: number) => (
                            <li key={i}>{strength}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-semibold text-sm mb-2">Support Strategies:</h4>
                        <div className="space-y-2">
                          {interpretation.content.support_strategies.map((strategy: any, i: number) => (
                            <div key={i} className="text-sm bg-primary-50 p-3 rounded-lg">
                              <p className="font-medium text-primary-900">{strategy.strategy}</p>
                              <p className="text-gray-600 text-xs mt-1">{strategy.example}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </main>
    </div>
  )
}
