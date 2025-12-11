'use client'

import { Mail, EyeOff, Eye, Lock, User } from 'lucide-react'
import Form from 'next/form'
import { register } from './action'
import { useActionState, useEffect, useState } from 'react'
import Link from 'next/link'
import { SubmitButton } from '@/components/SubmitButton'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { redirect } from 'next/navigation'

export default function Register() {
	const [showPassword, setShowPassword] = useState(false)
	const [showConfirmPassword, setShowConfirmPassword] = useState(false)
	const [formState, formAction] = useActionState(register, {
		data: null,
		error: null,
	})
	const [error, setError] = useState('')

	useEffect(() => {
		if (formState.data) {
			if (formState.error) setError(formState.error)
			else {
				redirect('/login?redirect_from=/register')
			}
		}
	}, [formState])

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
									Buat Akun Baru
								</h2>
								<p className='text-center text-gray-500 text-sm'>
									Daftar untuk memulai
								</p>
							</div>

							<div>
								<label
									htmlFor='name'
									className='block text-sm mb-2'
									style={{ color: 'var(--primary-color)' }}
								>
									Nama Lengkap
								</label>
								<div className='relative'>
									<div
										className='absolute left-3 top-1/2 -translate-y-1/2'
										style={{ color: 'var(--primary-color)' }}
									>
										<User size={20} />
									</div>
									<Input
										id='name'
										type='text'
										name='name'
										defaultValue={formState.data && formState.name}
										placeholder='Nama Anda'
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
									htmlFor='register-email'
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
										id='register-email'
										type='email'
										name='email'
										defaultValue={formState.data && formState.email}
										placeholder='masukkan@email.com'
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
									htmlFor='register-password'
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
										id='register-password'
										type={showPassword ? 'text' : 'password'}
										name='password'
										defaultValue={formState.data && formState.password}
										placeholder='••••••••'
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
										minLength={6}
									/>
									<button
										type='button'
										onClick={() => setShowPassword(!showPassword)}
										className='absolute right-3 top-1/2 -translate-y-1/2'
										style={{ color: 'var(--primary-color)' }}
									>
										{showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
									</button>
								</div>
							</div>

							<div>
								<label
									htmlFor='confirm-password'
									className='block text-sm mb-2'
									style={{ color: 'var(--primary-color)' }}
								>
									Konfirmasi Password
								</label>
								<div className='relative'>
									<div
										className='absolute left-3 top-1/2 -translate-y-1/2'
										style={{ color: 'var(--primary-color)' }}
									>
										<Lock size={20} />
									</div>
									<Input
										id='confirm-password'
										type={showConfirmPassword ? 'text' : 'password'}
										name='confirmPassword'
										defaultValue={formState.data && formState.confirmPassword}
										placeholder='••••••••'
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
										minLength={6}
									/>
									<button
										type='button'
										onClick={() => setShowConfirmPassword(!showConfirmPassword)}
										className='absolute right-3 top-1/2 -translate-y-1/2'
										style={{ color: 'var(--primary-color)' }}
									>
										{showConfirmPassword ? (
											<EyeOff size={20} />
										) : (
											<Eye size={20} />
										)}
									</button>
								</div>
							</div>
							{error && <p className='text-red-600'>{error}</p>}
							<SubmitButton>Daftar</SubmitButton>
						</Form>
					</div>
				</div>

				<div className='text-center mt-6'>
					<p className='text-sm text-gray-500'>
						Sudah punya akun?{' '}
						<Link href='/login' className='underline'>
							Login di sini
						</Link>
					</p>
				</div>
			</div>
		</div>
	)
}
