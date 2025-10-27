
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useState, useEffect } from 'react';
import type { Honor } from '@/lib/types';
import { useFirestore } from '@/firebase';
import { doc, setDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Pencil, PlusCircle } from 'lucide-react';

const honorCategories: Honor['category'][] = ['ADRA', 'Outdoor Industries', 'Vocational', 'Animal Husbandry', 'Spiritual', 'Arts & Crafts', 'Health & Science'];

const formSchema = z.object({
  name: z.string().min(2, 'Honor name must be at least 2 characters.'),
  category: z.enum(honorCategories as [string, ...string[]]),
  patchImageUrl: z.string().url().optional().or(z.literal('')),
});

type HonorFormProps = {
  honor?: Honor;
  onSuccess: () => void;
};

export default function HonorForm({ honor, onSuccess }: HonorFormProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: honor || {
      name: '',
      category: 'ADRA',
      patchImageUrl: '',
    },
  });

  useEffect(() => {
    if (open) {
      if (honor) {
        form.reset(honor);
      } else {
        form.reset({
          name: '',
          category: 'ADRA',
          patchImageUrl: '',
        });
      }
    }
  }, [honor, form, open]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
      let docRef;
      const data = { ...values, updatedAt: serverTimestamp() };

      if (honor) {
        docRef = doc(firestore, 'honors', honor.id);
        await setDoc(docRef, data, { merge: true });
        toast({ title: 'Honor Updated', description: `"${values.name}" has been updated.` });
      } else {
        const collectionRef = collection(firestore, 'honors');
        docRef = await addDoc(collectionRef, { ...data, createdAt: serverTimestamp() });
        toast({ title: 'Honor Created', description: `"${values.name}" has been created.` });
      }
      onSuccess();
      setOpen(false);
    } catch (e: any) {
      const permissionError = new FirestorePermissionError({
        path: honor ? `honors/${honor.id}` : 'honors',
        operation: honor ? 'update' : 'create',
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
        {honor ? (
          <Button variant="ghost" size="icon">
            <Pencil className="h-4 w-4" />
          </Button>
        ) : (
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Honor
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{honor ? 'Edit Honor' : 'Create New Honor'}</DialogTitle>
          <DialogDescription>
            {honor
              ? 'Update the details for this honor.'
              : 'Fill in the details for the new honor.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Honor Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Kucing" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {honorCategories.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="patchImageUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Patch Image URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://example.com/patch.png" {...field} />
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
                {loading ? 'Saving...' : 'Save Honor'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
