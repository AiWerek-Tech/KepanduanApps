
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
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useState, useEffect } from 'react';
import type { Club, Conference } from '@/lib/types';
import { useFirestore, useCollection } from '@/firebase';
import { doc, setDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Pencil, PlusCircle } from 'lucide-react';

const formSchema = z.object({
  name: z.string().min(3, 'Club name must be at least 3 characters.'),
  description: z.string().optional(),
  church: z.string().optional(),
  district: z.string().optional(),
  conferenceId: z.string().min(1, 'A conference must be selected.'),
  history: z.string().optional(),
  contactInfo: z.string().optional(),
});

type ClubFormProps = {
  club?: Club;
  onSuccess: () => void;
  /** Used by Conference Admins to scope new clubs to their conference */
  defaultConferenceId?: string;
  /** If true, the conference field is disabled (for Conference Admins) */
  isConferenceContext?: boolean;
};

export default function ClubForm({ club, onSuccess, defaultConferenceId, isConferenceContext = false }: ClubFormProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const firestore = useFirestore();
  const { toast } = useToast();
  const { data: conferences, loading: conferencesLoading } = useCollection<Conference>('conferences');

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      church: '',
      district: '',
      conferenceId: defaultConferenceId || '',
      history: '',
      contactInfo: '',
    },
  });

  useEffect(() => {
    if (open) {
        if (club) {
            form.reset(club);
        } else {
            form.reset({
                name: '',
                description: '',
                church: '',
                district: '',
                conferenceId: defaultConferenceId || '',
                history: '',
                contactInfo: '',
            });
        }
    }
  }, [club, form, open, defaultConferenceId]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
      let docRef;
      const data = { ...values, updatedAt: serverTimestamp() };

      if (club) {
        docRef = doc(firestore, 'clubs', club.id);
        await setDoc(docRef, data, { merge: true });
        toast({ title: 'Club Updated', description: `"${values.name}" has been updated.` });
      } else {
        const collectionRef = collection(firestore, 'clubs');
        docRef = await addDoc(collectionRef, { ...data, createdAt: serverTimestamp() });
        toast({ title: 'Club Created', description: `"${values.name}" has been created.` });
      }
      onSuccess();
      setOpen(false);
    } catch (e: any) {
      const permissionError = new FirestorePermissionError({
        path: club ? `clubs/${club.id}` : 'clubs',
        operation: club ? 'update' : 'create',
        requestResourceData: values,
      });
      errorEmitter.emit('permission-error', permissionError);
      toast({
        variant: 'destructive',
        title: 'Operation Failed',
        description: 'You do not have permission to perform this action.',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {club ? (
          <Button variant="ghost" size="icon">
            <Pencil className="h-4 w-4" />
          </Button>
        ) : (
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Club
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>{club ? 'Edit Club' : 'Create New Club'}</DialogTitle>
          <DialogDescription>
            {club
              ? 'Update the details for this club.'
              : 'Fill in the details for the new club.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Club Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Mahanaim Pathfinder Club" {...field} />
                  </FormControl>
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
                  <Select onValueChange={field.onChange} value={field.value} disabled={conferencesLoading || isConferenceContext}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={conferencesLoading ? "Loading..." : "Select a conference"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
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
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="A brief description of the club..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="church"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Church</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., GMAHK Mahanaim" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="district"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>District</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., DKI Jakarta" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="history"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Club History</FormLabel>
                  <FormControl>
                    <Textarea placeholder="A brief history of the club..." {...field} rows={3} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="contactInfo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Info</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., email@example.com or phone number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="mt-6 sticky bottom-0 bg-background py-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Saving...' : 'Save Club'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
