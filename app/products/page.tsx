// app/products/page.tsx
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
import { Textarea } from '@/components/ui/textarea'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog'
import { Package, Plus, DollarSign } from 'lucide-react'
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'

export default function ProductsPage() {
	const {
		businesses,
		currentBusiness,
		setCurrentBusinessId,
		products,
		refresh,
		loading,
	} = useBusinessContext()

	const [open, setOpen] = useState(false)
	const [name, setName] = useState('')
	const [description, setDescription] = useState('')
	const [unitPrice, setUnitPrice] = useState<number | ''>('')
	const [saving, setSaving] = useState(false)

	useEffect(() => {
		if (!currentBusiness && businesses.length > 0) {
			setCurrentBusinessId(businesses[0].id)
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [businesses])

	if (loading) return <div className='p-8 text-center'>Loading…</div>

	return (
		<div className='flex-1 p-8 space-y-8'>
			{/* Header */}
			<div className='flex items-center justify-between flex-wrap gap-2'>
				<div>
					<h1 className='text-4xl font-bold text-neutral-900 dark:text-neutral-50'>
						Products / Services
					</h1>
					<p className='text-neutral-600 dark:text-neutral-400 mt-1'>
						Choose a business to manage its product catalog.
					</p>
				</div>

				<div className='flex items-center gap-4'>
					<Select
						value={currentBusiness?.id ?? ''}
						onValueChange={(value) => setCurrentBusinessId(value)}
					>
						<SelectTrigger className='w-[180px] bg-white'>
							<SelectValue placeholder='Select business...' />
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

					<Dialog open={open} onOpenChange={setOpen}>
						<DialogTrigger asChild>
							<Button
								disabled={!currentBusiness}
								className='bg-linear-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold gap-2'
							>
								<Plus className='w-4 h-4' />
								Add Product
							</Button>
						</DialogTrigger>
						{currentBusiness && (
							<DialogContent className='sm:max-w-lg'>
								<DialogHeader>
									<DialogTitle>Add New Product</DialogTitle>
									<DialogDescription>
										Add a product to {currentBusiness?.name}
									</DialogDescription>
								</DialogHeader>

								<div className='space-y-4 py-4'>
									<div className='space-y-2'>
										<label className='text-sm font-semibold text-neutral-700 dark:text-neutral-300'>
											Product Name *
										</label>
										<Input
											placeholder='Product name or service'
											value={name}
											onChange={(e) => setName(e.target.value)}
										/>
									</div>

									<div className='space-y-2'>
										<label className='text-sm font-semibold text-neutral-700 dark:text-neutral-300'>
											Description
										</label>
										<Textarea
											placeholder='Product description (optional)'
											value={description}
											onChange={(e) => setDescription(e.target.value)}
											rows={3}
										/>
									</div>

									<div className='space-y-2'>
										<label className='text-sm font-semibold text-neutral-700 dark:text-neutral-300'>
											Unit Price *
										</label>
										<Input
											type='number'
											placeholder='Enter price'
											value={unitPrice}
											onChange={(e) =>
												setUnitPrice(
													e.target.value === '' ? '' : Number(e.target.value)
												)
											}
										/>
									</div>
								</div>

								<div className='flex justify-end gap-3 pt-4 border-t border-neutral-200 dark:border-neutral-800'>
									<Button variant='outline' onClick={() => setOpen(false)}>
										Cancel
									</Button>
									<Button
										onClick={async () => {
											if (!name.trim()) return alert('Name required')
											setSaving(true)
											try {
												const res = await fetch('/api/products', {
													method: 'POST',
													headers: { 'Content-Type': 'application/json' },
													body: JSON.stringify({
														businessId: currentBusiness.id,
														name: name.trim(),
														description: description.trim() || undefined,
														unitPrice: Number(unitPrice) || 0,
													}),
												})
												const data = await res.json()
												if (!res.ok) {
													console.error('create product failed', data)
													alert('Failed to create product')
													return
												}
												setOpen(false)
												setName('')
												setDescription('')
												setUnitPrice('')
												if (typeof refresh === 'function') await refresh()
												alert('Product created: ' + data.product.name)
											} catch (err) {
												console.error(err)
												alert('Unexpected error')
											} finally {
												setSaving(false)
											}
										}}
										disabled={saving || !name.trim()}
										className='bg-blue-600 hover:bg-blue-700'
									>
										{saving ? 'Creating...' : 'Add Product'}
									</Button>
								</div>
							</DialogContent>
						)}
					</Dialog>
				</div>
			</div>

			{/* Products Grid */}
			{!currentBusiness ? (
				<Card className='border-dashed'>
					<CardContent className='pt-8 text-center'>
						<Package className='w-12 h-12 text-neutral-300 dark:text-neutral-700 mx-auto mb-4' />
						<p className='text-neutral-600 dark:text-neutral-400 font-medium'>
							No business selected
						</p>
						<p className='text-sm text-neutral-500 dark:text-neutral-500 mt-1'>
							Please select a business to view and manage its products
						</p>
					</CardContent>
				</Card>
			) : products.length === 0 ? (
				<Card className='border-dashed'>
					<CardContent className='pt-8 text-center'>
						<Package className='w-12 h-12 text-neutral-300 dark:text-neutral-700 mx-auto mb-4' />
						<p className='text-neutral-600 dark:text-neutral-400 font-medium'>
							No products yet
						</p>
						<p className='text-sm text-neutral-500 dark:text-neutral-500 mt-1'>
							Click "Add Product" to create your first product for this business
						</p>
					</CardContent>
				</Card>
			) : (
				<div className='grid grid-cols-1 gap-6'>
					{products.map((p) => (
						<Card key={p.id} className='hover:shadow-lg transition-all'>
							<CardHeader className='pb-3'>
								<CardTitle className='text-lg text-neutral-900 dark:text-neutral-50'>
									{p.name}
								</CardTitle>
								<CardDescription className='mt-1'>
									{p.description ?? 'No description'}
								</CardDescription>
							</CardHeader>

							<CardContent>
								<div className='flex items-center gap-2 text-lg font-semibold'>
									<span>
										Rp {Number(p.unitPrice ?? 0).toLocaleString('id-ID')}
									</span>
								</div>
							</CardContent>
						</Card>
					))}
				</div>
			)}
		</div>
	)
}
