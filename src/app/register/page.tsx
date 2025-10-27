
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
import { useAuth, useFirestore, useCollection } from '@/firebase';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { UserProfile, Club, Conference } from '@/lib/types';

const appRoles: UserProfile['appRole'][] = ["Global Admin", "Conference Admin", "Club Director", "Adventurer", "Pathfinder", "Master Guide", "Contributor"];

const formSchema = z.object({
  fullName: z.string().min(2, { message: 'Full name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
  appRole: z.enum(appRoles as [string, ...string[]]),
  conferenceId: z.string().optional(),
  clubId: z.string().optional(),
});

export default function RegisterPage() {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const { data: conferences, loading: conferencesLoading } = useCollection<Conference>('conferences');
  const { data: clubs, loading: clubsLoading } = useCollection<Club>('clubs');

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      appRole: 'Pathfinder',
      conferenceId: '',
      clubId: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    let userCredential;
    try {
      userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      await updateProfile(user, {
        displayName: values.fullName,
      });

      const userProfileData: Omit<UserProfile, 'id'> = {
        uid: user.uid,
        email: values.email,
        displayName: values.fullName,
        photoURL: user.photoURL || '',
        appRole: values.appRole,
        conferenceId: values.conferenceId === 'NONE' ? undefined : values.conferenceId,
        clubId: values.clubId === 'NONE' ? undefined : values.clubId,
        createdAt: serverTimestamp() as any,
      };
      
      const userDocRef = doc(firestore, 'users', user.uid);
      
      await setDoc(userDocRef, userProfileData);

      toast({
        title: 'Pendaftaran Berhasil!',
        description: 'Anda akan diarahkan ke dasbor.',
      });
      router.push('/dashboard');
    } catch (error: any) {
      console.error('Registration failed:', error);
      
      let description = 'Terjadi kesalahan. Silakan coba lagi.';
      if (error.code === 'auth/email-already-in-use') {
        description = 'Email ini sudah terdaftar. Silakan gunakan email lain atau masuk.';
      } else if (error.code?.includes('blocked') || error.code === 'auth/requests-to-this-api-identitytoolkit-method-google.cloud.identitytoolkit.v1.authenticationservice.signup-are-blocked.') {
        description = 'Pendaftaran akun baru diblokir oleh konfigurasi keamanan proyek ini. Harap hubungi administrator.';
      }

      // We only emit a permission error if the auth part succeeded but firestore failed.
      if (userCredential && error.name === 'FirebaseError' && error.code.includes('permission-denied')) {
        const permissionError = new FirestorePermissionError({
            path: `users/${userCredential.user.uid}`,
            operation: 'create',
            requestResourceData: values,
        });
        errorEmitter.emit('permission-error', permissionError);
        description = 'Gagal menyimpan profil pengguna. Anda mungkin tidak memiliki izin.';
      }

      toast({
        variant: 'destructive',
        title: 'Pendaftaran Gagal',
        description,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-10rem)] py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Buat Akun Baru</CardTitle>
          <CardDescription>
            Isi formulir di bawah ini untuk memulai petualangan Anda.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="grid gap-4">
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nama Lengkap</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" {...field} disabled={loading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="m@example.com" {...field} disabled={loading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} disabled={loading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="appRole"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Peran</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={loading}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih sebuah peran" />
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
                    <FormLabel>Afiliasi Konferens (Opsional)</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || ''} disabled={conferencesLoading || loading}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={conferencesLoading ? "Memuat..." : "Pilih konferens"} />
                        </Trigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="NONE">Tidak ada</SelectItem>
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
                    <FormLabel>Afiliasi Klub (Opsional)</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || ''} disabled={clubsLoading || loading}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={clubsLoading ? "Memuat..." : "Pilih klub"} />
                        </Trigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="NONE">Tidak ada</SelectItem>
                        {clubs?.map(club => (
                            <SelectItem key={club.id} value={club.id}>{club.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="flex flex-col">
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Memproses...' : 'Buat Akun'}
              </Button>
              <div className="mt-4 text-center text-sm">
                Sudah punya akun?{' '}
                <Link href="/login" className="underline">
                  Masuk
                </Link>
              </div>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
