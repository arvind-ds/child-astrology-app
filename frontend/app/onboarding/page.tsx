'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { trpc } from '@/lib/trpc/client'
import { useForm } from 'react-hook-form'

type FormData = {
  name: string
  birthDate: string
  birthTime: string
  hasExactTime: boolean
  birthCity: string
  birthLatitude: number
  birthLongitude: number
  birthTimezone: string
}

export default function OnboardingPage() {
  const router = useRouter()
  const [isCalculating, setIsCalculating] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>()

  const createChild = trpc.children.create.useMutation({
    onSuccess: (data) => {
      router.push(`/child/${data.id}`)
    },
  })

  const onSubmit = async (data: FormData) => {
    setIsCalculating(true)
    
    const birthDatetime = new Date(`${data.birthDate}T${data.birthTime || '12:00'}:00`)
    
    // In production, use a geocoding API to get lat/lng from city
    // For now, using placeholder values
    const lat = 37.7749 // San Francisco example
    const lng = -122.4194
    const timezone = 'America/Los_Angeles'

    await createChild.mutateAsync({
      name: data.name,
      birthDatetime,
      birthCity: data.birthCity,
      birthLatitude: lat,
      birthLongitude: lng,
      birthTimezone: timezone,
      hasExactTime: data.hasExactTime,
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-4xl font-bold text-center mb-2">Add Your Child</h1>
          <p className="text-gray-600 text-center mb-12">
            Enter your child's birth details to generate their natal chart
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="card space-y-6">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Child's Name
              </label>
              <input
                type="text"
                {...register('name', { required: true })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Emma"
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">Name is required</p>
              )}
            </div>

            {/* Birth Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Birth Date
              </label>
              <input
                type="date"
                {...register('birthDate', { required: true })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              {errors.birthDate && (
                <p className="text-red-500 text-sm mt-1">Birth date is required</p>
              )}
            </div>

            {/* Birth Time */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Birth Time (if known)
              </label>
              <input
                type="time"
                {...register('birthTime')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <div className="mt-2">
                <label className="flex items-center gap-2 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    {...register('hasExactTime')}
                    className="rounded border-gray-300"
                  />
                  I know the exact birth time
                </label>
              </div>
            </div>

            {/* Birth City */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Birth City
              </label>
              <input
                type="text"
                {...register('birthCity', { required: true })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="San Francisco, CA"
              />
              {errors.birthCity && (
                <p className="text-red-500 text-sm mt-1">Birth city is required</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isCalculating}
              className="w-full btn-primary py-4 text-lg disabled:opacity-50"
            >
              {isCalculating ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Calculating Chart...
                </span>
              ) : (
                'Generate Birth Chart'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
