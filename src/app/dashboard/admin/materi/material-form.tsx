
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useState, useEffect } from 'react';
import type { Material } from '@/lib/types';
import { useFirestore } from '@/firebase';
import { doc, setDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Pencil, PlusCircle } from 'lucide-react';

const classLevels = ["Little Lamb", "Early Bird", "Busy Bee", "Sunbeam", "Builder", "Helping Hands", "Friend", "Companion", "Explorer", "Ranger", "Voyager", "Guide", "Master Guide"];

const formSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters.'),
  textContent: z.string().optional(),
  pdfUrl: z.string().optional(),
  audioUrl: z.string().optional(),
  youtubeUrl: z.string().url().optional().or(z.literal('')),
  category: z.string().optional(),
  classLevel: z.enum(classLevels as [string, ...string[]]).optional(),
});

type MaterialFormProps = {
  material?: Material;
  onSuccess: () => void;
};

export default function MaterialForm({ material, onSuccess }: MaterialFormProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      textContent: '',
      pdfUrl: '',
      audioUrl: '',
      youtubeUrl: '',
      category: '',
      classLevel: undefined,
    },
  });

  useEffect(() => {
    if (open) {
      if (material) {
          form.reset(material);
      } else {
          form.reset({
              title: '',
              textContent: '',
              pdfUrl: '',
              audioUrl: '',
              youtubeUrl: '',
              category: '',
              classLevel: undefined,
          });
      }
    }
  }, [material, form, open]);


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
      let docRef;
      const data = { ...values, updatedAt: serverTimestamp() };

      if (material) {
        docRef = doc(firestore, 'materials', material.id);
        await setDoc(docRef, data, { merge: true });
        toast({ title: 'Material Updated', description: `"${values.title}" has been updated.` });
      } else {
        const collectionRef = collection(firestore, 'materials');
        docRef = await addDoc(collectionRef, {...data, createdAt: serverTimestamp()});
        toast({ title: 'Material Created', description: `"${values.title}" has been created.` });
      }
      onSuccess();
      setOpen(false);
    } catch (e: any) {
        const permissionError = new FirestorePermissionError({
            path: material ? `materials/${material.id}` : 'materials',
            operation: material ? 'update' : 'create',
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
        {material ? (
          <Button variant="ghost" size="icon">
            <Pencil className="h-4 w-4" />
          </Button>
        ) : (
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Material
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>{material ? 'Edit Material' : 'Create New Material'}</DialogTitle>
          <DialogDescription>
            {material ? 'Update the details for this learning material.' : 'Fill in the details for the new learning material.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Basic Knot Tying" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="textContent"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Text Content</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Write the main content of the material here..." {...field} rows={5} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="classLevel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Class Level</FormLabel>
                   <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a class level" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {classLevels.map(level => (
                          <SelectItem key={level} value={level}>{level}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
                  <FormControl>
                    <Input placeholder="e.g., Outdoor Living" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="youtubeUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>YouTube URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://www.youtube.com/watch?v=..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="pdfUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Google Drive PDF ID</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter the Google Drive file ID for the PDF" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="audioUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Google Drive Audio ID</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter the Google Drive file ID for the audio" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="mt-6 sticky bottom-0 bg-background py-4">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save Material'}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
