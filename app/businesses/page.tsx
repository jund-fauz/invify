// app/businesses/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseUser } from '@/lib/useSupabaseClient'
import { useBusinessContext } from '@/context/BusinessContext'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog'
import { Building2, Plus, Mail, Phone, MapPin, CreditCard } from 'lucide-react'
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

export default function BusinessesPage() {
	const router = useRouter()
	const { user, loading: userLoading } = useSupabaseUser()
	const { businesses, refresh } = useBusinessContext()

	const [open, setOpen] = useState(false)
	const [saving, setSaving] = useState(false)

	// form fields
	const [name, setName] = useState('')
	const [logoUrl, setLogoUrl] = useState('')
	const [address, setAddress] = useState('')
	const [email, setEmail] = useState('')
	const [phone, setPhone] = useState('')
	const [taxId, setTaxId] = useState('')
	const [bankName, setBankName] = useState('')
	const [bankAccountNumber, setBankAccountNumber] = useState('')
	const [bankAccountName, setBankAccountName] = useState('')
	const [currency, setCurrency] = useState('IDR')

	if (userLoading) return <div className='p-8 text-center'>Loading…</div>
	if (!user)
		return (
			<div className='p-8 text-center'>
				You must sign in to manage businesses.
			</div>
		)

	const handleCreate = async () => {
		if (!name.trim()) return alert('Business name required')
		setSaving(true)

		try {
			const res = await fetch('/api/businesses', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					ownerId: user.id,
					name: name.trim(),
					logoUrl: logoUrl || null,
					address: address || null,
					email: email || null,
					phone: phone || null,
					taxId: taxId || null,
					bankName: bankName || null,
					bankAccountNumber: bankAccountNumber || null,
					bankAccountName: bankAccountName || null,
					currency,
				}),
			})
			const data = await res.json()
			if (!res.ok) {
				console.error('create business failed', data)
				alert('Failed to create business: ' + (data?.error ?? res.statusText))
				return
			}

			// close modal, reset fields
			setOpen(false)
			setName('')
			setLogoUrl('')
			setAddress('')
			setEmail('')
			setPhone('')
			setTaxId('')
			setBankName('')
			setBankAccountName('')
			setBankAccountNumber('')

			// refresh BusinessProvider data (so new business appears)
			if (typeof refresh === 'function') await refresh()
			alert('Business created: ' + data.business.name)
		} catch (err) {
			console.error(err)
			alert('Unexpected error')
		} finally {
			setSaving(false)
		}
	}

	return (
		<div className='flex-1 p-8 space-y-8 bg-(--secondary-color)'>
			{/* Header */}
			<div className='flex items-center justify-between'>
				<div>
					<h1 className='text-4xl font-bold text-neutral-900 dark:text-neutral-50'>
						Businesses
					</h1>
					<p className='text-neutral-600 dark:text-neutral-400 mt-1'>
						Manage all your business accounts
					</p>
				</div>
				<Dialog open={open} onOpenChange={setOpen}>
					<DialogTrigger asChild>
						<Button className='bg-linear-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold gap-2'>
							<Plus className='w-4 h-4' />
							Add Business
						</Button>
					</DialogTrigger>
					<DialogContent className='sm:max-w-2xl max-h-[80vh] overflow-y-auto'>
						<DialogHeader>
							<DialogTitle>Create New Business</DialogTitle>
							<DialogDescription>
								Add a new business account to manage invoices and customers
							</DialogDescription>
						</DialogHeader>

						<div className='space-y-4 py-4'>
							{/* Basic Info */}
							<div className='space-y-2'>
								<label className='text-sm font-semibold text-neutral-700 dark:text-neutral-300'>
									Business Name *
								</label>
								<Input
									placeholder='PT Example / Business Name'
									value={name}
									onChange={(e) => setName(e.target.value)}
								/>
							</div>

							<div className='space-y-2'>
								<label className='text-sm font-semibold text-neutral-700 dark:text-neutral-300'>
									Currency
								</label>
								<Select
									value={currency}
									onValueChange={(value) => setCurrency(value)}
								>
									<SelectTrigger className='w-full'>
										<SelectValue placeholder='Select currency' />
									</SelectTrigger>
									<SelectContent>
										<SelectGroup>
											<SelectItem value='IDR'>
												IDR (Indonesian Rupiah)
											</SelectItem>
											<SelectItem value='USD'>USD (US Dollar)</SelectItem>
											<SelectItem value='EUR'>EUR (Euro)</SelectItem>
										</SelectGroup>
									</SelectContent>
								</Select>
							</div>

							{/* Contact Info */}
							<div className='pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-2'>
								<h3 className='text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-3'>
									Contact Information
								</h3>

								<div className='space-y-2'>
									<label className='text-xs font-medium text-neutral-600 dark:text-neutral-400'>
										Email
									</label>
									<Input
										type='email'
										placeholder='business@example.com'
										value={email}
										onChange={(e) => setEmail(e.target.value)}
									/>
								</div>

								<div className='space-y-2'>
									<label className='text-xs font-medium text-neutral-600 dark:text-neutral-400'>
										Phone
									</label>
									<Input
										placeholder='+62...'
										value={phone}
										onChange={(e) => setPhone(e.target.value)}
									/>
								</div>

								<div className='space-y-2'>
									<label className='text-xs font-medium text-neutral-600 dark:text-neutral-400'>
										Address
									</label>
									<Input
										placeholder='Street address...'
										value={address}
										onChange={(e) => setAddress(e.target.value)}
									/>
								</div>
							</div>

							{/* Tax & Banking */}
							<div className='pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-2'>
								<h3 className='text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-3'>
									Tax & Banking
								</h3>

								<div className='space-y-2'>
									<label className='text-xs font-medium text-neutral-600 dark:text-neutral-400'>
										Tax ID
									</label>
									<Input
										placeholder='Tax ID / NPWP'
										value={taxId}
										onChange={(e) => setTaxId(e.target.value)}
									/>
								</div>

								<div className='space-y-2'>
									<label className='text-xs font-medium text-neutral-600 dark:text-neutral-400'>
										Bank Name
									</label>
									<Input
										placeholder='Bank name'
										value={bankName}
										onChange={(e) => setBankName(e.target.value)}
									/>
								</div>

								<div className='space-y-2'>
									<label className='text-xs font-medium text-neutral-600 dark:text-neutral-400'>
										Bank Account Number
									</label>
									<Input
										placeholder='Account number'
										value={bankAccountNumber}
										onChange={(e) => setBankAccountNumber(e.target.value)}
									/>
								</div>

								<div className='space-y-2'>
									<label className='text-xs font-medium text-neutral-600 dark:text-neutral-400'>
										Account Holder Name
									</label>
									<Input
										placeholder='Name on account'
										value={bankAccountName}
										onChange={(e) => setBankAccountName(e.target.value)}
									/>
								</div>
							</div>
						</div>

						<div className='flex justify-end gap-3 pt-4 border-t border-neutral-200 dark:border-neutral-800'>
							<Button variant='outline' onClick={() => setOpen(false)}>
								Cancel
							</Button>
							<Button
								onClick={handleCreate}
								disabled={saving || !name.trim()}
								className='bg-blue-600 hover:bg-blue-700'
							>
								{saving ? 'Creating...' : 'Create Business'}
							</Button>
						</div>
					</DialogContent>
				</Dialog>
			</div>

			{/* Businesses Grid */}
			{businesses.length === 0 ? (
				<Card className='border-dashed'>
					<CardContent className='pt-8 text-center'>
						<Building2 className='w-12 h-12 text-neutral-300 dark:text-neutral-700 mx-auto mb-4' />
						<p className='text-neutral-600 dark:text-neutral-400 font-medium'>
							No businesses yet
						</p>
						<p className='text-sm text-neutral-500 dark:text-neutral-500 mt-1'>
							Click "Add Business" to create your first business account
						</p>
					</CardContent>
				</Card>
			) : (
				<Accordion type='single' collapsible className='grid grid-cols-1 gap-6'>
					{businesses.map((b) => (
						<AccordionItem value={`item-${b.id}`} key={b.id} className='hover:shadow-lg transition-all bg-white px-6'>
							<AccordionTrigger>
								<div className='flex-1 flex items-start justify-between'>
									<div className='flex-1'>
										<CardTitle className='text-xl text-neutral-900 dark:text-neutral-50'>
											{b.name}
										</CardTitle>
										<CardDescription className='mt-1'>
											{b.address ?? '-'}
										</CardDescription>
									</div>
									<Badge variant='secondary' className='ml-2'>
										{b.currency}
									</Badge>
								</div>
							</AccordionTrigger>

							<AccordionContent className='space-y-3'>
								{/* Contact Info */}
								<div className='space-y-2'>
									{b.email && (
										<div className='flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400'>
											<Mail className='w-4 h-4' />
											<span>{b.email}</span>
										</div>
									)}
									{b.phone && (
										<div className='flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400'>
											<Phone className='w-4 h-4' />
											<span>{b.phone}</span>
										</div>
									)}
									{b.taxId && (
										<div className='flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400'>
											<CreditCard className='w-4 h-4' />
											<span>Tax ID: {b.taxId}</span>
										</div>
									)}
								</div>

								{/* Bank Info */}
								{b.bankName && (
									<div className='pt-2 border-t border-neutral-200 dark:border-neutral-800'>
										<p className='text-xs text-neutral-600 dark:text-neutral-400 mb-2'>
											Bank Account
										</p>
										<div className='text-sm space-y-1'>
											<p className='font-medium text-neutral-900 dark:text-neutral-50'>
												{b.bankName}
											</p>
											<p className='text-neutral-600 dark:text-neutral-400'>
												{b.bankAccountNumber}
											</p>
											<p className='text-neutral-600 dark:text-neutral-400 italic'>
												{b.bankAccountName}
											</p>
										</div>
									</div>
								)}
							</AccordionContent>
						</AccordionItem>
					))}
				</Accordion>
			)}
		</div>
	)
}
