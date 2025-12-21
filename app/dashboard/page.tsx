'use client'

import React, { useEffect, useState, useMemo } from 'react'
import { useBusinessContext } from '@/context/BusinessContext'
import { InvoiceCard } from '@/components/InvoiceCard'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import Link from 'next/link'
import { FileText, Plus, TrendingUp } from 'lucide-react'

export default function DashboardPage() {
	const { currentBusiness, refresh } = useBusinessContext()
	const [invoices, setInvoices] = useState<any[]>([])
	const [loading, setLoading] = useState(false)
	const [searchTerm, setSearchTerm] = useState('')
	const [statusFilter, setStatusFilter] = useState<string | null>(null)

	useEffect(() => {
		if (!currentBusiness) return
		fetchInvoices()
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [currentBusiness])

	async function fetchInvoices() {
		if (!currentBusiness) return
		setLoading(true)
		try {
			const res = await fetch(
				`/api/invoices?business_id=${encodeURIComponent(currentBusiness.id)}`
			)
			const payload = await res.json()
			if (!res.ok) {
				console.error('fetch invoices failed', payload)
				setInvoices([])
				return
			}
			setInvoices(Array.isArray(payload.data) ? payload.data : [])
		} catch (err) {
			console.error('fetch invoices error', err)
			setInvoices([])
		} finally {
			setLoading(false)
		}
	}

	async function toggleStatus(id: string, newStatus: string) {
		try {
			const res = await fetch(
				`/api/invoices/${encodeURIComponent(id)}/status`,
				{
					method: 'PATCH',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ status: newStatus }),
				}
			)
			const payload = await res.json().catch(() => null)
			if (!res.ok) {
				console.error('Failed toggle status', payload ?? {})
				alert('Gagal mengganti status. Lihat console.')
				return
			}

			// refresh local list and business context data
			await fetchInvoices()
			if (typeof refresh === 'function') await refresh()
		} catch (err) {
			console.error('Failed toggle status', err)
			alert('Gagal mengganti status. Lihat console.')
		}
	}

	// Filter dan search logic
	const filteredInvoices = useMemo(() => {
		return invoices.filter((inv) => {
			// Status filter
			if (statusFilter && inv.status !== statusFilter) {
				return false
			}

			// Search filter
			if (searchTerm.trim()) {
				const searchLower = searchTerm.toLowerCase()
				const invoiceNumberMatch = inv.invoice_number
					?.toLowerCase()
					.includes(searchLower)
				const customerNameMatch = inv.customer_name
					?.toLowerCase()
					.includes(searchLower)

				if (!invoiceNumberMatch && !customerNameMatch) {
					return false
				}
			}

			return true
		})
	}, [invoices, searchTerm, statusFilter])

	// Get unique statuses for filter dropdown
	const uniqueStatuses = useMemo(() => {
		return [...new Set(invoices.map((inv) => inv.status))].sort()
	}, [invoices])

	// Stats
	const stats = useMemo(() => {
		const total = invoices.reduce(
			(sum, inv) => sum + (Number(inv.total) || 0),
			0
		)
		const paid = invoices.filter((inv) => inv.status === 'paid').length
		const sent = invoices.filter((inv) => inv.status === 'sent').length

		return { total, paid, sent }
	}, [invoices])

	if (!currentBusiness) {
		return (
			<div className='flex-1 p-8 flex items-center justify-center'>
				<Card className='border-dashed'>
					<CardContent className='pt-6'>
						<p className='text-neutral-600'>No business selected</p>
					</CardContent>
				</Card>
			</div>
		)
	}

	return (
		<div className='flex-1 p-8 space-y-8 bg-(--secondary-color)'>
			{/* Header */}
			<div className='flex justify-between items-start'>
				<div>
					<h1 className='text-4xl font-bold text-neutral-900 dark:text-neutral-50'>
						Invoices
					</h1>
					<p className='text-neutral-600 dark:text-neutral-400 mt-1'>
						Manage your invoices for{' '}
						<span className='font-semibold text-neutral-900 dark:text-neutral-50'>
							{currentBusiness.name}
						</span>
					</p>
				</div>
				<Link href='/invoices/new'>
					<Button className='bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold gap-2'>
						<Plus className='w-4 h-4' />
						Create Invoice
					</Button>
				</Link>
			</div>

			{/* Stats */}
			<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
				<Card>
					<CardHeader className='pb-3'>
						<CardTitle className='text-xl font-medium text-neutral-600 dark:text-neutral-400'>
							Total Revenue
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className='text-3xl font-bold text-neutral-900 dark:text-neutral-50'>
							Rp{stats.total.toLocaleString('id-ID')}
						</div>
						<p className='text-xs text-neutral-500 mt-2 flex items-center gap-1'>
							<TrendingUp className='w-3 h-3 text-emerald-500' />
							From all invoices
						</p>
					</CardContent>
				</Card>

				<Card className='bg-emerald-600 dark:bg-emerald-400'>
					<CardHeader className='pb-3'>
						<CardTitle className='text-xl font-medium text-neutral-200 dark:text-neutral-400'>
							Paid
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className='text-3xl font-bold text-white'>
							{stats.paid}
						</div>
						<p className='text-xs text-neutral-200 mt-2'>
							Invoices marked as paid
						</p>
					</CardContent>
				</Card>

				<Card className='bg-purple-800 dark:bg-purple-400'>
					<CardHeader className='pb-3'>
						<CardTitle className='text-xl font-medium text-neutral-200'>
							Sent
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className='text-3xl font-bold text-white'>
							{stats.sent}
						</div>
						<p className='text-xs text-neutral-200 mt-2'>Pending invoices</p>
					</CardContent>
				</Card>
			</div>

			{/* Filters */}
			<Card>
				<CardHeader>
					<CardTitle className='text-lg'>Filters</CardTitle>
					<CardDescription>Search and filter your invoices</CardDescription>
				</CardHeader>
				<CardContent>
					<div className='flex flex-col md:flex-row gap-4'>
						{/* Search Input */}
						<div className='flex-1'>
							<label className='text-sm font-medium text-neutral-700 dark:text-neutral-300 block mb-2'>
								Search
							</label>
							<Input
								type='text'
								placeholder='Invoice number or customer name...'
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className='w-full'
							/>
						</div>

						{/* Status Filter */}
						<div className='w-full md:w-48'>
							<label className='text-sm font-medium text-neutral-700 dark:text-neutral-300 block mb-2'>
								Status
							</label>
							<Select
								value={statusFilter || ''}
								onValueChange={(val) => setStatusFilter(val || null)}
							>
								<SelectTrigger>
									<SelectValue placeholder='All statuses' />
								</SelectTrigger>
								<SelectContent>
									<SelectGroup>
										<SelectLabel>All statuses</SelectLabel>
										{uniqueStatuses.map((status) => (
											<SelectItem key={status} value={status}>
												{status.charAt(0).toUpperCase() + status.slice(1)}
											</SelectItem>
										))}
									</SelectGroup>
								</SelectContent>
							</Select>
						</div>

						{/* Clear Filters Button */}
						<div className='flex items-end'>
							<Button
								onClick={() => {
									setSearchTerm('')
									setStatusFilter(null)
								}}
								variant='outline'
								className='w-full md:w-auto'
							>
								Clear
							</Button>
						</div>
					</div>

					{/* Results counter */}
					<div className='text-sm text-neutral-600 dark:text-neutral-400 mt-4'>
						Showing{' '}
						<span className='font-semibold'>{filteredInvoices.length}</span> of{' '}
						<span className='font-semibold'>{invoices.length}</span> invoices
					</div>
				</CardContent>
			</Card>

			{/* Loading State */}
			{loading && (
				<Card>
					<CardContent className='pt-6 text-center'>
						<p className='text-neutral-600 dark:text-neutral-400'>
							Loading invoices...
						</p>
					</CardContent>
				</Card>
			)}

			{/* Empty States */}
			{!loading && invoices.length === 0 && (
				<Card className='border-dashed'>
					<CardContent className='pt-8 text-center'>
						<FileText className='w-12 h-12 text-neutral-300 dark:text-neutral-700 mx-auto mb-4' />
						<p className='text-neutral-600 dark:text-neutral-400 font-medium'>
							No invoices yet
						</p>
						<p className='text-sm text-neutral-500 dark:text-neutral-500 mt-1'>
							Create your first invoice to get started
						</p>
						<Link href='/invoices/new'>
							<Button className='mt-4 bg-linear-to-r from-emerald-500 to-teal-500'>
								Create Invoice
							</Button>
						</Link>
					</CardContent>
				</Card>
			)}

			{!loading && filteredInvoices.length === 0 && invoices.length > 0 && (
				<Card className='border-dashed'>
					<CardContent className='pt-6 text-center'>
						<p className='text-neutral-600 dark:text-neutral-400'>
							No invoices match your filter
						</p>
					</CardContent>
				</Card>
			)}

			{/* Invoices Grid */}
			{!loading && filteredInvoices.length > 0 && (
				<div className='grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6'>
					{filteredInvoices.map((inv) => (
						<InvoiceCard
							key={inv.id ?? inv.idx ?? JSON.stringify(inv)}
							invoice={inv}
							onToggleStatus={toggleStatus}
						/>
					))}
				</div>
			)}
		</div>
	)
}
