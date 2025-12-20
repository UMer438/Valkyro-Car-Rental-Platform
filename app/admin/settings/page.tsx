"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function SettingsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Settings</h1>
                <p className="text-slate-500">Manage your account and preferences.</p>
            </div>

            <Tabs defaultValue="profile" className="w-full max-w-4xl">
                <TabsList className="bg-white border p-1 text-slate-900">
                    <TabsTrigger value="profile">Profile</TabsTrigger>
                    <TabsTrigger value="security">Security</TabsTrigger>
                    <TabsTrigger value="notifications">Notifications</TabsTrigger>
                </TabsList>

                <TabsContent value="profile" className="mt-6 space-y-6">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6 text-slate-900">
                        <div className="space-y-2">
                            <h3 className="text-lg font-medium">Personal Information</h3>
                            <p className="text-sm text-slate-500">Update your admin profile details.</p>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="name">Full Name</Label>
                                <Input id="name" defaultValue="Admin User" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input id="email" defaultValue="admin@valkyro.com" />
                            </div>
                        </div>
                        <Button className="bg-slate-900 text-white">Save Changes</Button>
                    </div>
                </TabsContent>

                <TabsContent value="security" className="mt-6">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6 text-slate-900">
                        <div className="space-y-2">
                            <h3 className="text-lg font-medium">Password</h3>
                            <p className="text-sm text-slate-500">Change your password.</p>
                        </div>
                        <div className="space-y-4 max-w-sm">
                            <div className="space-y-2">
                                <Label htmlFor="current">Current Password</Label>
                                <Input id="current" type="password" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="new">New Password</Label>
                                <Input id="new" type="password" />
                            </div>
                        </div>
                        <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300">
                            Check for Compromised Passwords
                        </Button>
                    </div>
                </TabsContent>

                <TabsContent value="notifications" className="mt-6">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-center h-48 text-slate-400">
                        <p>Notification settings coming soon.</p>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    )
}
