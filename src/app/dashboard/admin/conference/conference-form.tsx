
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
import { Input } from '@/components/ui/input';
import { useState, useEffect } from 'react';
import type { Conference } from '@/lib/types';
import { useFirestore } from '@/firebase';
import { doc, setDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Pencil, PlusCircle } from 'lucide-react';

const formSchema = z.object({
  name: z.string().min(3, 'Conference name must be at least 3 characters.'),
  region: z.string().min(2, 'Region must be at least 2 characters.'),
  logoUrl: z.string().url().optional().or(z.literal('')),
});

type ConferenceFormProps = {
  conference?: Conference;
  onSuccess: () => void;
};

export default function ConferenceForm({ conference, onSuccess }: ConferenceFormProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: conference || {
      name: '',
      region: '',
      logoUrl: '',
    },
  });

  useEffect(() => {
    if (conference) {
      form.reset(conference);
    } else {
        form.reset({ name: '', region: '', logoUrl: '' });
    }
  }, [conference, form, open]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
      let docRef;
      const data = { ...values, updatedAt: serverTimestamp() };

      if (conference) {
        docRef = doc(firestore, 'conferences', conference.id);
        await setDoc(docRef, data, { merge: true });
        toast({ title: 'Conference Updated', description: `"${values.name}" has been updated.` });
      } else {
        const collectionRef = collection(firestore, 'conferences');
        docRef = await addDoc(collectionRef, { ...data, createdAt: serverTimestamp() });
        toast({ title: 'Conference Created', description: `"${values.name}" has been created.` });
      }
      onSuccess();
      setOpen(false);
    } catch (e: any) {
      const permissionError = new FirestorePermissionError({
        path: conference ? `conferences/${conference.id}` : 'conferences',
        operation: conference ? 'update' : 'create',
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
        {conference ? (
          <Button variant="ghost" size="icon">
            <Pencil className="h-4 w-4" />
          </Button>
        ) : (
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Conference
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{conference ? 'Edit Conference' : 'Create New Conference'}</DialogTitle>
          <DialogDescription>
            {conference
              ? 'Update the details for this conference.'
              : 'Fill in the details for the new conference.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Conference Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Konferens DKI Jakarta dan Sekitarnya" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="region"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Region</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Jawa Bagian Barat" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="logoUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Logo URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://example.com/logo.png" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Saving...' : 'Save Conference'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
