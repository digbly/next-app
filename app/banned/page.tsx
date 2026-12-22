import { logoutAction } from '@/actions/auth'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function BannedPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Account disabled</CardTitle>
          <CardDescription>
            This account has been banned by an administrator. Contact support if you think this is
            a mistake.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={logoutAction}>
            <button type="submit" className={buttonVariants()}>
              Sign out
            </button>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
