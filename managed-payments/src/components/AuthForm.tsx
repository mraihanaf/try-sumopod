import { Link, useNavigate } from '@tanstack/react-router'
import { useAuthActions } from '@convex-dev/auth/react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '#/components/Button'
import { Field } from '#/components/Field'

export function AuthForm({ mode }: { mode: 'signIn' | 'signUp' }) {
  const { signIn } = useAuthActions()
  const navigate = useNavigate()
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const isSignUp = mode === 'signUp'

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    form.set('flow', mode)
    setBusy(true)
    setError(undefined)
    try {
      await signIn('password', form)
      await navigate({ to: '/' })
    } catch {
      setError(
        isSignUp
          ? 'Could not create the account. Use a password of 8+ characters.'
          : 'Email or password is incorrect.',
      )
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-24">
      <form
        onSubmit={(e) => void onSubmit(e)}
        className="flex w-full max-w-[440px] flex-col gap-6"
      >
        <h1 className="font-display text-6xl font-medium">
          {isSignUp ? 'Create account' : 'Sign in'}
        </h1>
        <p className="text-[15px] text-muted">
          {isSignUp
            ? 'Save your details for faster checkout.'
            : 'Welcome back. Sign in to see your orders.'}
        </p>
        {isSignUp && <Field label="Full name" name="name" required />}
        <Field label="Email" name="email" type="email" required />
        <Field
          label="Password"
          name="password"
          type="password"
          minLength={8}
          required
        />
        {error && <p className="text-sm text-danger">{error}</p>}
        <Button type="submit" disabled={busy}>
          {isSignUp ? 'Create account' : 'Sign in'}
        </Button>
        <p className="flex gap-1.5 text-sm text-muted">
          {isSignUp ? 'Already have an account?' : 'New to Selvedge?'}
          <Link
            to={isSignUp ? '/sign-in' : '/sign-up'}
            className="font-medium text-ink underline"
          >
            {isSignUp ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </form>
    </div>
  )
}
