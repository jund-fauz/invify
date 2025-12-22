// app/customers/page.tsx
'use client'

import { useEffect, useState } from 'react'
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
import { Users, Plus, Mail, Phone, MapPin } from 'lucide-react'
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from '@/components/ui/accordion'
import { Business } from '@/lib/types'
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '@/components/ui/alert-dialog'

export default function CustomersPage() {
	const {
		businesses,
		currentBusiness,
		setCurrentBusinessId,
		customers,
		addCustomer,
		editCustomer,
		deleteCustomer,
		refresh,
		loading,
	} = useBusinessContext()

	const [open, setOpen] = useState(false)
	const [deleteOpen, setDeleteOpen] = useState(false)
	const [edit, setEdit] = useState(false)
	const [id, setId] = useState('')
	const [name, setName] = useState('')
	const [type, setType] = useState<'B2B' | 'B2C'>('B2C')
	const [email, setEmail] = useState('')
	const [phone, setPhone] = useState('')
	const [address, setAddress] = useState('')
	const [taxId, setTaxId] = useState('')
	const [saving, setSaving] = useState(false)

	const createCustomer = async (currentBussiness: Business) => {
		if (!name.trim()) return alert('Name required')
		setSaving(true)
		try {
			const created = await addCustomer({
				businessId: currentBusiness?.id as string,
				name: name.trim(),
				type,
				email: email.trim() || undefined,
				phone: phone.trim() || undefined,
				address: address.trim() || undefined,
				taxId: taxId.trim() || undefined,
			})
			setId('')
			setName('')
			setEmail('')
			setPhone('')
			setAddress('')
			setTaxId('')
			setType('B2C')
			setOpen(false)
			if (typeof refresh === 'function') await refresh()
			alert('Customer created: ' + created.name)
		} catch (err) {
			console.error(err)
			alert('Failed to create customer')
		} finally {
			setSaving(false)
		}
	}

	const editCustomerOnClick = async (currentBussiness: Business) => {
		if (!name.trim()) return alert('Name required')
		setSaving(true)
		try {
			const created = await editCustomer({
				id,
				businessId: currentBusiness?.id as string,
				name: name.trim(),
				type,
				email: email.trim() || undefined,
				phone: phone.trim() || undefined,
				address: address.trim() || undefined,
				taxId: taxId.trim() || undefined,
			})
			setId('')
			setName('')
			setEmail('')
			setPhone('')
			setAddress('')
			setTaxId('')
			setType('B2C')
			setOpen(false)
			if (typeof refresh === 'function') await refresh()
			alert('Customer updated: ' + created.name)
		} catch (err) {
			console.error(err)
			alert('Failed to update customer')
		} finally {
			setSaving(false)
		}
	}

	const deleteCustomerOnClick = async () => {
		setSaving(true)
		try {
			deleteCustomer(id)
			setId('')
			setDeleteOpen(false)
			if (typeof refresh === 'function') await refresh()
			alert('Customer deleted.')
		} catch (err) {
			console.error(err)
			alert('Failed to delete customer')
		} finally {
			setSaving(false)
		}
	}

	// ensure we have a selected business (pick first automatically if none)
	useEffect(() => {
		if (!currentBusiness && businesses.length > 0) {
			setCurrentBusinessId(businesses[0].id)
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [businesses])

	if (loading) {
		return <div className='p-8 text-center'>Loading…</div>
	}

	return (
		<div className='flex-1 p-8 space-y-8 bg-(--secondary-color)'>
			{/* Header */}
			<div className='flex items-center justify-between flex-wrap gap-2'>
				<div>
					<h1 className='text-4xl font-bold text-neutral-900 dark:text-neutral-50'>
						Customers
					</h1>
					<p className='text-neutral-600 dark:text-neutral-400 mt-1'>
						Choose a business first, then manage its customers.
					</p>
				</div>

				<div className='flex items-center gap-4'>
					<Select
						value={currentBusiness?.id ?? ''}
						onValueChange={(value) => setCurrentBusinessId(value)}
					>
						<SelectTrigger className='w-[180px] bg-white'>
							<SelectValue placeholder='Select business…' />
						</SelectTrigger>
						<SelectContent>
							<SelectGroup>
								<SelectLabel>Select business…</SelectLabel>
								{businesses.map((b) => (
									<SelectItem key={b.id} value={b.id}>
										{b.name}
									</SelectItem>
								))}
							</SelectGroup>
						</SelectContent>
					</Select>

					<Dialog
						open={open}
						onOpenChange={(state) => {
							if (!state) {
								setId('')
								setName('')
								setEmail('')
								setPhone('')
								setAddress('')
								setTaxId('')
								setType('B2C')
								setOpen(false)
								setEdit(false)
							}
							setOpen(state)
						}}
					>
						<DialogTrigger asChild>
							<Button
								disabled={!currentBusiness}
								className='bg-linear-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold gap-2'
							>
								<Plus className='w-4 h-4' />
								Add Customer
							</Button>
						</DialogTrigger>
						{currentBusiness && (
							<DialogContent className='sm:max-w-2xl max-h-[80vh] overflow-y-auto'>
								<DialogHeader>
									<DialogTitle>Add New Customer</DialogTitle>
									<DialogDescription>
										Add a customer to {currentBusiness?.name}
									</DialogDescription>
								</DialogHeader>

								<div className='space-y-4 py-4'>
									<div className='space-y-2'>
										<label className='text-sm font-semibold text-neutral-700 dark:text-neutral-300'>
											Customer Name *
										</label>
										<Input
											placeholder='Customer name'
											value={name}
											onChange={(e) => setName(e.target.value)}
										/>
									</div>

									<div className='space-y-2'>
										<label className='text-sm font-semibold text-neutral-700 dark:text-neutral-300'>
											Customer Type *
										</label>
										<Select
											value={type}
											onValueChange={(value) => setType(value as 'B2B' | 'B2C')}
										>
											<SelectTrigger className='w-full'>
												<SelectValue placeholder='Select customer type' />
											</SelectTrigger>
											<SelectContent>
												<SelectGroup>
													<SelectItem value='B2C'>B2C - Individual</SelectItem>
													<SelectItem value='B2B'>B2B - Business</SelectItem>
												</SelectGroup>
											</SelectContent>
										</Select>
									</div>

									<div className='space-y-2'>
										<label className='text-sm font-semibold text-neutral-700 dark:text-neutral-300'>
											Email
										</label>
										<Input
											type='email'
											placeholder='customer@example.com'
											value={email}
											onChange={(e) => setEmail(e.target.value)}
										/>
									</div>

									<div className='space-y-2'>
										<label className='text-sm font-semibold text-neutral-700 dark:text-neutral-300'>
											Phone
										</label>
										<Input
											placeholder='+62...'
											value={phone}
											onChange={(e) => setPhone(e.target.value)}
										/>
									</div>

									<div className='space-y-2'>
										<label className='text-sm font-semibold text-neutral-700 dark:text-neutral-300'>
											Address
										</label>
										<Input
											placeholder='Address'
											value={address}
											onChange={(e) => setAddress(e.target.value)}
										/>
									</div>

									<div className='space-y-2'>
										<label className='text-sm font-semibold text-neutral-700 dark:text-neutral-300'>
											Tax ID
										</label>
										<Input
											placeholder='Tax ID / NPWP (if applicable)'
											value={taxId}
											onChange={(e) => setTaxId(e.target.value)}
										/>
									</div>
								</div>

								<div className='flex justify-end gap-3 pt-4 border-t border-neutral-200 dark:border-neutral-800'>
									<Button variant='destructive' onClick={() => setOpen(false)}>
										Cancel
									</Button>
									<Button
										onClick={
											edit
												? () => editCustomerOnClick(currentBusiness)
												: () => createCustomer(currentBusiness)
										}
										disabled={saving || !name.trim()}
										className='from-emerald-500 to-teal-500 bg-linear-to-r hover:opacity-90'
									>
										{edit
											? saving
												? 'Updating...'
												: 'Update Customer'
											: saving
											? 'Creating...'
											: 'Add Customer'}
									</Button>
								</div>
							</DialogContent>
						)}
					</Dialog>
				</div>
			</div>

			{/* Customers Grid */}
			{!currentBusiness ? (
				<Card className='border-dashed'>
					<CardContent className='pt-8 text-center'>
						<Users className='w-12 h-12 text-neutral-300 dark:text-neutral-700 mx-auto mb-4' />
						<p className='text-neutral-600 dark:text-neutral-400 font-medium'>
							No business selected
						</p>
						<p className='text-sm text-neutral-500 dark:text-neutral-500 mt-1'>
							Please select a business to view and manage its customers
						</p>
					</CardContent>
				</Card>
			) : customers.length === 0 ? (
				<Card className='border-dashed'>
					<CardContent className='pt-8 text-center'>
						<Users className='w-12 h-12 text-neutral-300 dark:text-neutral-700 mx-auto mb-4' />
						<p className='text-neutral-600 dark:text-neutral-400 font-medium'>
							No customers yet
						</p>
						<p className='text-sm text-neutral-500 dark:text-neutral-500 mt-1'>
							Click "Add Customer" to create your first customer for this
							business
						</p>
					</CardContent>
				</Card>
			) : (
				<Accordion type='single' collapsible className='grid grid-cols-1 gap-6'>
					{customers.map((c) => (
						<AccordionItem
							value={`item-${c.id}`}
							key={c.id}
							className='hover:shadow-lg transition-all bg-white px-6'
						>
							<AccordionTrigger>
								<div className='flex-1 flex items-start justify-between'>
									<div className='flex-1'>
										<CardTitle className='text-xl text-neutral-900 dark:text-neutral-50'>
											{c.name}
										</CardTitle>
										<CardDescription className='mt-1'>
											{c.email ?? c.phone ?? 'No contact info'}
										</CardDescription>
									</div>
									<Badge
										variant={c.type === 'B2B' ? 'default' : 'secondary'}
										className='ml-2'
									>
										{c.type}
									</Badge>
								</div>
							</AccordionTrigger>

							<AccordionContent className='space-y-2'>
								{c.email && (
									<div className='flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400'>
										<Mail className='w-4 h-4' />
										<span>{c.email}</span>
									</div>
								)}
								{c.phone && (
									<div className='flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400'>
										<Phone className='w-4 h-4' />
										<span>{c.phone}</span>
									</div>
								)}
								{c.address && (
									<div className='flex items-start gap-2 text-sm text-neutral-600 dark:text-neutral-400'>
										<MapPin className='w-4 h-4 mt-0.5 shrink-0' />
										<span>{c.address}</span>
									</div>
								)}
								{c.taxId && (
									<div className='text-xs text-neutral-500 dark:text-neutral-500 pt-2 border-t border-neutral-200 dark:border-neutral-800'>
										<span className='font-medium'>Tax ID:</span> {c.taxId}
									</div>
								)}
								<div className='flex justify-end gap-2'>
									<Button
										className='bg-yellow-400 hover:bg-yellow-500 text-slate-900'
										onClick={() => {
											setOpen(true)
											setId(c.id)
											setName(c.name)
											setType(c.type)
											setEmail(c.email || '')
											setPhone(c.phone || '')
											setAddress(c.address || '')
											setTaxId(c.taxId || '')
											setEdit(true)
										}}
									>
										Edit
									</Button>
									<Button
										variant='destructive'
										onClick={() => {
											setId(c.id)
											setDeleteOpen(true)
										}}
									>
										Delete
									</Button>
								</div>
							</AccordionContent>
						</AccordionItem>
					))}
				</Accordion>
			)}
			<AlertDialog
				open={deleteOpen}
				onOpenChange={(state) => {
					if (!state) setId('')
					setDeleteOpen(state)
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
						<AlertDialogDescription>
							This action cannot be undone. This will permanently delete
							customer and remove the customer data from our servers.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction onClick={deleteCustomerOnClick}>Continue</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	)
}
