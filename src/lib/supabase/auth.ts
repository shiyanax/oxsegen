import { supabase } from './client'
import type { SignUpWithPasswordCredentials, SignInWithPasswordCredentials } from '@supabase/supabase-js'

export const authService = {
    async signInWithEmailPassword(credentials: SignInWithPasswordCredentials) {
        const { data, error } = await supabase.auth.signInWithPassword(credentials)
        if (error) throw error
        return data
    },

    async signUpWithEmailPassword(credentials: SignUpWithPasswordCredentials) {
        const { data, error } = await supabase.auth.signUp(credentials)
        if (error) throw error
        return data
    },

    async signOut() {
        const { error } = await supabase.auth.signOut()
        if (error) throw error
    },

    async getSession() {
        const { data: { session }, error } = await supabase.auth.getSession()
        if (error) throw error
        return session
    },

    onAuthStateChange(callback: (event: string, session: any) => void) {
        const { data: { subscription } } = supabase.auth.onAuthStateChange(callback)
        return subscription
    }
}
