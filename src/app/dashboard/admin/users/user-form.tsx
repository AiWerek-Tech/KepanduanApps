
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useState, useEffect } from 'react';
import type { UserProfile, Club, Conference } from '@/lib/types';
import { useFirestore, useCollection } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Pencil } from 'lucide-react';

const appRoles: UserProfile['appRole'][] = ["Global Admin", "Conference Admin", "Club Director", "Adventurer", "Pathfinder", "Master Guide", "Contributor"];

const formSchema = z.object({
  appRole: z.enum(appRoles as [string, ...string[]]),
  clubId: z.string().optional(),
  conferenceId: z.string().optional(),
});

type UserFormProps = {
  userProfile: UserProfile;
  onSuccess: () => void;
};

export default function UserForm({ userProfile, onSuccess }: UserFormProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const { data: clubs, loading: clubsLoading } = useCollection<Club>('clubs');
  const { data: conferences, loading: conferencesLoading } = useCollection<Conference>('conferences');

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      appRole: userProfile.appRole || 'Adventurer',
      clubId: userProfile.clubId || '',
      conferenceId: userProfile.conferenceId || '',
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        appRole: userProfile.appRole || 'Adventurer',
        clubId: userProfile.clubId || '',
        conferenceId: userProfile.conferenceId || '',
      });
    }
  }, [userProfile, form, open]);


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    const userDocRef = doc(firestore, 'users', userProfile.id);

    const dataToUpdate = {
        appRole: values.appRole,
        clubId: values.clubId === 'NONE' ? null : values.clubId || null,
        conferenceId: values.conferenceId === 'NONE' ? null : values.conferenceId || null,
    };

    setDoc(userDocRef, dataToUpdate, { merge: true })
        .then(() => {
            toast({ title: 'User Updated', description: `${userProfile.displayName}'s profile has been updated.` });
            onSuccess();
            setOpen(false);
        })
        .catch(async (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: userDocRef.path,
                operation: 'update',
                requestResourceData: dataToUpdate,
            });
            errorEmitter.emit('permission-error', permissionError);
            toast({
                variant: 'destructive',
                title: 'Operation Failed',
                description: 'You do not have permission to perform this action.',
            });
        })
        .finally(() => {
            setLoading(false);
        });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
            <Pencil className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit User: {userProfile.displayName}</DialogTitle>
          <DialogDescription>
            Update the user's role and affiliation.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="appRole"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Application Role</FormLabel>
                   <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {appRoles.map(role => (
                          <SelectItem key={role} value={role}>{role}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="conferenceId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Conference</FormLabel>
                   <Select onValueChange={field.onChange} value={field.value || ''}>
                    <FormControl>
                      <SelectTrigger disabled={conferencesLoading}>
                        <SelectValue placeholder={conferencesLoading ? "Loading..." : "Assign to a conference"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="NONE">None</SelectItem>
                      {conferences?.map(conf => (
                          <SelectItem key={conf.id} value={conf.id}>{conf.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="clubId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Club</FormLabel>
                   <Select onValueChange={field.onChange} value={field.value || ''}>
                    <FormControl>
                      <SelectTrigger disabled={clubsLoading}>
                        <SelectValue placeholder={clubsLoading ? "Loading clubs..." : "Assign to a club"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="NONE">None</SelectItem>
                      {clubs?.map(club => (
                          <SelectItem key={club.id} value={club.id}>{club.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="mt-6">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
