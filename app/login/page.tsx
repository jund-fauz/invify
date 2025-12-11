'use client'

import { Mail, EyeOff, Eye, Lock } from 'lucide-react'
import Form from 'next/form'
import { login } from './action'
import { Input } from '@/components/ui/input'
import { useActionState, useEffect, useState } from 'react'
import Link from 'next/link'
import { SubmitButton } from '@/components/SubmitButton'
import { redirect, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { Toaster } from '@/components/ui/sonner'

export default function Login() {
	const [showPassword, setShowPassword] = useState(false)
	const [formState, formAction] = useActionState(login, {
		data: null,
		error: null,
	})
	const [error, setError] = useState(false)
	const params = useSearchParams()

	useEffect(() => {
		if (formState.data) {
			if (formState.error) setError(true)
			else {
				redirect('/dashboard')
			}
		}
	}, [formState])

	useEffect(() => {
		if (params.get('redirect_from')) toast('Berhasil sign up!')
	}, [])

	return (
		<div
			className='min-h-screen flex items-center justify-center px-4'
			style={{ backgroundColor: '#E3FDFD' }}
		>
			<div className='w-full max-w-md'>
				<div className='bg-white rounded-2xl shadow-xl overflow-hidden'>
					<div className='p-8'>
						<Form action={formAction} className='space-y-6'>
							<div>
								<h2
									className='text-center mb-2'
									style={{ color: 'var(--primary-color)' }}
								>
									Selamat Datang Kembali!
								</h2>
								<p className='text-center text-gray-500 text-sm'>
									Silakan login ke akun Anda
								</p>
							</div>

							<div>
								<label
									htmlFor='email'
									className='block text-sm mb-2'
									style={{ color: 'var(--primary-color)' }}
								>
									Email
								</label>
								<div className='relative'>
									<div
										className='absolute left-3 top-1/2 -translate-y-1/2'
										style={{ color: 'var(--primary-color)' }}
									>
										<Mail size={20} />
									</div>
									<Input
										id='email'
										type='email'
										name='email'
										placeholder='masukkan@email.com'
										defaultValue={formState.data && formState.email}
										className='w-full pl-10 pr-4 py-3 rounded-lg border-2 outline-none transition-all'
										style={{
											borderColor: '#CBFIF5',
										}}
										onFocus={(e) => {
											e.target.style.borderColor = 'var(--primary-color)'
										}}
										onBlur={(e) => {
											e.target.style.borderColor = '#CBFIF5'
										}}
										required
									/>
								</div>
							</div>

							<div>
								<label
									htmlFor='password'
									className='block text-sm mb-2'
									style={{ color: 'var(--primary-color)' }}
								>
									Password
								</label>
								<div className='relative'>
									<div
										className='absolute left-3 top-1/2 -translate-y-1/2'
										style={{ color: 'var(--primary-color)' }}
									>
										<Lock size={20} />
									</div>
									<Input
										id='password'
										type={showPassword ? 'text' : 'password'}
										name='password'
										minLength={6}
										placeholder={showPassword ? 'password' : '••••••••'}
										defaultValue={formState.data && formState.password}
										className='w-full pl-10 pr-12 py-3 rounded-lg border-2 outline-none transition-all'
										style={{
											borderColor: '#CBFIF5',
										}}
										onFocus={(e) => {
											e.target.style.borderColor = 'var(--primary-color)'
										}}
										onBlur={(e) => {
											e.target.style.borderColor = '#CBFIF5'
										}}
										required
									/>
									<button
										type='button'
										onClick={() => setShowPassword(!showPassword)}
										className='absolute right-3 top-1/2 -translate-y-1/2 hover:cursor-pointer'
										style={{ color: 'var(--primary-color)' }}
									>
										{showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
									</button>
								</div>
							</div>
							{error && (
								<p className='text-red-600'>Email atau password salah</p>
							)}
							<SubmitButton>Login</SubmitButton>
						</Form>
					</div>
				</div>

				<div className='text-center mt-6'>
					<p className='text-sm text-gray-500'>
						Belum punya akun?{' '}
						<Link href='/register' className='underline'>
							Daftar sekarang
						</Link>
					</p>
				</div>
			</div>
			<Toaster />
		</div>
	)
}
