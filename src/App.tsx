import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

function App() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Mobile App</Badge>
          </div>
          <Avatar>
            <AvatarImage src="https://github.com/shadcn.png" alt="User" />
            <AvatarFallback>U</AvatarFallback>
          </Avatar>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className="text-center py-12">
          <h1 className="text-4xl font-bold mb-4">Welcome to Your App</h1>
          <p className="text-muted-foreground text-lg mb-6 max-w-2xl mx-auto">
            A clean, modern template built with React, Tailwind CSS, and shadcn/ui.
            Start building your amazing project today.
          </p>
          <div className="flex gap-4 justify-center">
            <Button>Get Started</Button>
            <Button variant="outline">Learn More</Button>
          </div>
        </section>

        <Separator className="my-12" />

        {/* Features Section */}
        <section className="py-8">
          <h2 className="text-2xl font-semibold text-center mb-8">Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Fast Development</CardTitle>
                <CardDescription>
                  Built with Vite for lightning-fast HMR and builds
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Experience instant feedback during development with hot module replacement.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Modern UI</CardTitle>
                <CardDescription>
                  Beautiful components powered by shadcn/ui
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Accessible, customizable components that follow best practices.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Type Safe</CardTitle>
                <CardDescription>
                  Full TypeScript support for better DX
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Catch errors early with comprehensive type checking.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <Separator className="my-12" />

        {/* Simple Form Section */}
        <section className="py-8 max-w-md mx-auto">
          <h2 className="text-2xl font-semibold text-center mb-8">Quick Setup</h2>
          <Card>
            <CardHeader>
              <CardTitle>Get Started</CardTitle>
              <CardDescription>Enter your details to begin</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" placeholder="••••••••" />
              </div>
              <Button className="w-full">Continue</Button>
            </CardContent>
          </Card>
        </section>

        <Separator className="my-12" />

        {/* Tabs Section */}
        <section className="py-8 max-w-2xl mx-auto">
          <h2 className="text-2xl font-semibold text-center mb-8">Explore</h2>
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="p-4">
              <p className="text-muted-foreground">Overview content goes here.</p>
            </TabsContent>
            <TabsContent value="analytics" className="p-4">
              <p className="text-muted-foreground">Analytics content goes here.</p>
            </TabsContent>
            <TabsContent value="reports" className="p-4">
              <p className="text-muted-foreground">Reports content goes here.</p>
            </TabsContent>
          </Tabs>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>Built with React, Tailwind CSS, and shadcn/ui</p>
        </div>
      </footer>
    </div>
  )
}

export default App
