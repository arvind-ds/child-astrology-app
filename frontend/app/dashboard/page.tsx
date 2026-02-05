'use client'

import { useUser } from '@clerk/nextjs'
import { trpc } from '@/lib/trpc/client'
import Link from 'next/link'
import { Plus, User, Calendar } from 'lucide-react'

export default function DashboardPage() {
  const { user } = useUser()
  const { data: children, isLoading } = trpc.children.list.useQuery()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-primary-700">ChildStar</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">Hello, {user?.firstName}</span>
            <Link href="/api/auth/signout" className="text-gray-600 hover:text-gray-900">
              Sign Out
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold">Your Children</h2>
          <Link href="/onboarding" className="btn-primary flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Add Child
          </Link>
        </div>

        {children && children.length === 0 ? (
          <div className="card text-center py-16">
            <User className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No children added yet</h3>
            <p className="text-gray-600 mb-6">
              Add your first child to start receiving personalized insights
            </p>
            <Link href="/onboarding" className="btn-primary inline-flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Add Your First Child
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {children?.map((child) => (
              <Link
                key={child.id}
                href={`/child/${child.id}`}
                className="card hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-semibold mb-1">{child.name}</h3>
                    <p className="text-sm text-gray-600 flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(child.birthDatetime).toLocaleDateString()}
                    </p>
                  </div>
                  {child.chartData && (
                    <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded">
                      Chart Ready
                    </span>
                  )}
                </div>
                <div className="text-sm text-gray-500">
                  {child.birthCity}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
