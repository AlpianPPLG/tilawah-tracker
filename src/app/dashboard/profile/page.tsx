'use client';

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { apiCall } from '@/hooks/useApi';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const loadProfile = async () => {
    const res = await apiCall('/api/user');
    const json = await res.json();
    if (json.success) {
      setName(json.data.name);
      setEmail(json.data.email);
    }
    setLoading(false);
  };

  useEffect(() => { loadProfile(); }, []);

  const save = async () => {
    const res = await apiCall('/api/user', {
      method: 'PUT',
      body: JSON.stringify({ name, email, password: password || undefined }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success('Profile updated');
      // update local storage user for header display
      const current = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem('user', JSON.stringify({ ...current, name: json.data.name, email: json.data.email }));
    } else {
      toast.error(json.error || 'Update failed');
    }
  };

  const deleteAccount = async () => {
    const res = await apiCall('/api/user', { method: 'DELETE' });
    const json = await res.json();
    if (json.success) {
      toast.success('Account deleted');
      logout();
    } else {
      toast.error(json.error || 'Deletion failed');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl">
        <h1 className="text-2xl font-bold">Profile</h1>

        <Card>
          <CardHeader>
            <CardTitle>Account Details</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-muted-foreground">Loading...</div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">New Password</Label>
                  <Input id="password" type="password" placeholder="Leave blank to keep current" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>

                <div className="flex gap-2">
                  <Button onClick={save}>Save Changes</Button>
                  <Button variant="outline" onClick={() => { setName(''); setEmail(''); setPassword(''); loadProfile(); }}>Reset</Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Danger Zone</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Delete Account</div>
                <p className="text-sm text-muted-foreground">This action is irreversible. All your data will be removed.</p>
              </div>
              <Button variant="destructive" onClick={() => setConfirmOpen(true)}>Delete</Button>
            </div>
          </CardContent>
        </Card>

        <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your account and remove your data from our servers.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={deleteAccount}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DashboardLayout>
  );
}
