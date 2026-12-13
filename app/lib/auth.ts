import { supabase } from './supabase'
import { cookies } from 'next/headers'

export async function getUser() {
  try {
    // In a real app, this would validate JWT token from cookies/headers
    // For now, we'll check if there's a session in Supabase auth
    const { data: { session } } = await supabase.auth.getSession()
    
    if (!session?.user) {
      // Fallback to checking local storage / mock user
      // This is a temporary solution for development
      const mockUser = {
        id: 'user-123',
        email: 'admin@con02.com',
        role: 'admin',
        full_name: 'Mohamed Ashraf Elhady'
      }
      return { user: mockUser }
    }

    // Get user role from profiles
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', session.user.id)
      .single()

    return { 
      user: { 
        id: session.user.id, 
        email: session.user.email,
        role: profile?.role || 'operator',
        full_name: session.user.user_metadata?.full_name || 'User'
      } 
    }
  } catch (error) {
    console.error('Auth error:', error)
    return { user: null }
  }
}

export async function requireAuth() {
  const { user } = await getUser()
  if (!user) {
    throw new Error('Unauthorized')
  }
  return user
}

export function hasPermission(userRole: string, requiredRoles: string[]): boolean {
  const roleHierarchy: Record<string, number> = {
    admin: 7,
    manager: 6,
    supervisor: 5,
    operator: 4,
    qc: 3,
    warehouse: 2,
    maintenance: 1
  }

  const userLevel = roleHierarchy[userRole] || 0
  return requiredRoles.some(role => roleHierarchy[role] <= userLevel)
}