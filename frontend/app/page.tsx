import Link from 'next/link'
import { ArrowRight, Sparkles, Heart, Brain } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      {/* Header */}
      <header className="container mx-auto px-4 py-6 flex justify-between items-center">
        <div className="text-2xl font-bold text-primary-700">ChildStar</div>
        <div className="flex gap-4">
          <Link href="/sign-in" className="text-gray-600 hover:text-gray-900">
            Sign In
          </Link>
          <Link href="/sign-up" className="btn-primary">
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Understand Your Child's
            <span className="text-primary-600"> Natural Strengths</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Get personalized insights into your child's learning style, emotional needs, 
            and developmental patterns using astrological wisdom backed by real astronomical data.
          </p>
          <Link href="/sign-up" className="inline-flex items-center btn-primary text-lg px-8 py-4">
            Start Free Trial
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-24 max-w-5xl mx-auto">
          <div className="card text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-coral/10 text-coral rounded-lg mb-4">
              <Brain className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Learning Insights</h3>
            <p className="text-gray-600">
              Discover how your child learns best—visual, hands-on, or analytical. 
              Get specific strategies for school and homework.
            </p>
          </div>

          <div className="card text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-sky/10 text-sky rounded-lg mb-4">
              <Heart className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Emotional Patterns</h3>
            <p className="text-gray-600">
              Understand your child's emotional needs, stress responses, 
              and how to provide the right support at each age.
            </p>
          </div>

          <div className="card text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-100 text-primary-600 rounded-lg mb-4">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Age-Specific Guidance</h3>
            <p className="text-gray-600">
              Receive practical advice tailored to your child's current developmental 
              stage, from toddler to teen.
            </p>
          </div>
        </div>

        {/* How It Works */}
        <div className="mt-24 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="space-y-6">
            <div className="flex gap-4 items-start">
              <div className="flex-shrink-0 w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center font-semibold">
                1
              </div>
              <div>
                <h4 className="font-semibold text-lg mb-1">Enter Birth Details</h4>
                <p className="text-gray-600">
                  Provide your child's birth date, time, and location. We use Swiss Ephemeris 
                  for astronomically accurate calculations.
                </p>
              </div>
            </div>
            <div className="flex gap-4 items-start">
              <div className="flex-shrink-0 w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center font-semibold">
                2
              </div>
              <div>
                <h4 className="font-semibold text-lg mb-1">Generate Birth Chart</h4>
                <p className="text-gray-600">
                  See your child's complete natal chart with planetary positions, 
                  houses, and aspects visualized in an interactive wheel.
                </p>
              </div>
            </div>
            <div className="flex gap-4 items-start">
              <div className="flex-shrink-0 w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center font-semibold">
                3
              </div>
              <div>
                <h4 className="font-semibold text-lg mb-1">Get Actionable Insights</h4>
                <p className="text-gray-600">
                  Receive practical, parent-friendly guidance on learning, emotions, 
                  behavior, and development—no mystical jargon.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t mt-24 py-12">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p>© 2024 ChildStar. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
