// src/app/invoices/new/page.tsx
'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useBusinessContext } from '@/context/BusinessContext'
import {
	type InvoiceItem,
	type InvoiceState,
	type InvoiceTax,
} from '@/lib/types'
import {
	createEmptyInvoiceState,
	createEmptyItem,
	recalculateInvoice,
} from '@/lib/invoice'

import { StepIndicator } from '@/components/invoices/StepIndicator'
import { Step1CustomerMeta } from '@/components/invoices/Step1CustomerMeta'
import { Step2Items } from '@/components/invoices/Step2Items'
import { Step3TaxesSummary } from '@/components/invoices/Step3TaxesSummary'
import { Step4Preview } from '@/components/invoices/Step4Preview'
import DownloadInvoiceButton from '@/components/invoices/DownloadInvoiceButton'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Download, Save, FileText } from 'lucide-react'

type Step = 1 | 2 | 3 | 4

export default function NewInvoicePage() {
	const router = useRouter()
	const {
		currentBusiness,
		customers,
		products,
		refresh: refreshBusiness,
	} = useBusinessContext()
	const [step, setStep] = useState<Step>(1)
	const [invoice, setInvoice] = useState<InvoiceState | null>(null)
	const [saving, setSaving] = useState(false)

	useEffect(() => {
		if (currentBusiness && !invoice) {
			const fetchNextInvoiceNumber = async () => {
				try {
					const res = await fetch(
						`/api/invoices/next-number?business_id=${currentBusiness.id}`
					)
					if (!res.ok) {
						throw new Error('Failed to fetch next invoice number')
					}
					const data = await res.json()
					const invoiceNumber =
						data.invoiceNumber || `INV-${new Date().getFullYear()}-0001`

					const base = createEmptyInvoiceState(currentBusiness.id)
					setInvoice(
						recalculateInvoice({
							...base,
							business: currentBusiness,
							invoiceNumber: invoiceNumber,
						})
					)
				} catch (err) {
					console.error('Error fetching next invoice number:', err)
					// Fallback to default
					const base = createEmptyInvoiceState(currentBusiness.id)
					const year = new Date().getFullYear()
					setInvoice(
						recalculateInvoice({
							...base,
							business: currentBusiness,
							invoiceNumber: `INV-${year}-0001`,
						})
					)
				}
			}

			fetchNextInvoiceNumber()
		}
	}, [currentBusiness, invoice])

	const canGoNext = useMemo(() => {
		if (!invoice) return false

		if (step === 1) {
			return Boolean(invoice.customerId && invoice.issueDate && invoice.dueDate)
		}

		if (step === 2) {
			const hasItem = invoice.items.length > 0
			const hasValidItem = invoice.items.some(
				(item) => item.description && item.quantity > 0 && item.unitPrice >= 0
			)
			return hasItem && hasValidItem
		}

		if (step === 3) {
			return invoice.total > 0
		}

		return true
	}, [invoice, step])

	const updateInvoice = (patch: Partial<InvoiceState>) => {
		setInvoice((prev) => {
			if (!prev) return prev
			const merged = { ...prev, ...patch }
			return recalculateInvoice(merged)
		})
	}

	const goNext = () => {
		if (step < 4 && canGoNext) {
			setStep((s) => (s + 1) as Step)
		}
	}

	const goPrev = () => {
		if (step > 1) {
			setStep((s) => (s - 1) as Step)
		}
	}

	const handleCustomerChange = (customerId: string) => {
		const customer = customers.find((c) => c.id === customerId) ?? null
		updateInvoice({
			customerId: customerId || undefined,
			customer: customer ?? undefined,
		})
	}

	const handleMetaChange = (field: keyof InvoiceState, value: any) => {
		updateInvoice({ [field]: value } as Partial<InvoiceState>)
	}

	const handleItemChange = (id: string, patch: Partial<InvoiceItem>) => {
		if (!invoice) return
		const items = invoice.items.map((item) =>
			item.id === id ? { ...item, ...patch } : item
		)
		updateInvoice({ items })
	}

	const handleAddItem = () => {
		if (!invoice) return
		const items = [...invoice.items, createEmptyItem()]
		updateInvoice({ items })
	}

	const handleRemoveItem = (id: string) => {
		if (!invoice) return
		const items = invoice.items.filter((item) => item.id !== id)
		updateInvoice({ items })
	}

	const handleTaxChange = (id: string, patch: Partial<InvoiceTax>) => {
		if (!invoice) return
		const taxes = invoice.taxes.map((tax) =>
			tax.id === id ? { ...tax, ...patch } : tax
		)
		updateInvoice({ taxes })
	}

	const handleAddTax = (initial?: Partial<InvoiceTax>) => {
		const tax: InvoiceTax = {
			id: crypto.randomUUID(),
			label: initial?.label ?? '',
			rate: initial?.rate ?? 0,
			direction: initial?.direction ?? 'add',
			amount: 0,
		}
		if (!invoice) return
		const taxes = [...invoice.taxes, tax]
		updateInvoice({ taxes })
	}

	const handleRemoveTax = (id: string) => {
		if (!invoice) return
		const taxes = invoice.taxes.filter((t) => t.id !== id)
		updateInvoice({ taxes })
	}

	const handleSaveDraft = async () => {
		if (!invoice) return
		setSaving(true)
		try {
			const res = await fetch('/api/invoices', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(invoice),
			})
			const payload = await res.json().catch(() => null)
			if (!res.ok) {
				console.error('Save draft failed', payload)
				alert('Failed to save invoice. See console.')
				return
			}

			const created = payload?.invoice ?? payload
			if (created?.id) {
				updateInvoice({ id: created.id })
			}

			await refreshBusiness()
			alert('Invoice saved.')
		} catch (err) {
			console.error('Save draft failed', err)
			alert('Failed to save invoice. See console.')
		} finally {
			setSaving(false)
		}
	}

	const handleSaveAndDownload = async () => {
		if (!invoice) return
		setSaving(true)

		try {
			let invoiceId = invoice.id

			if (!invoiceId) {
				const res = await fetch('/api/invoices', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(invoice),
				})
				const payload = await res.json().catch(() => null)
				if (!res.ok) {
					console.error('Save draft failed', payload)
					alert('Failed to save invoice. See console.')
					setSaving(false)
					return
				}
				const created = payload?.invoice ?? payload
				invoiceId = created?.id
				if (invoiceId) updateInvoice({ id: invoiceId })
				await refreshBusiness()
			}

			if (!invoiceId) {
				alert('Cannot download: missing invoice id after save.')
				setSaving(false)
				return
			}

			const pdfRes = await fetch(`/api/invoices/${invoiceId}/pdf`)
			if (!pdfRes.ok) {
				const text = await pdfRes.text().catch(() => '')
				console.error('PDF fetch failed', text)
				alert('Failed to download PDF. See console.')
				setSaving(false)
				return
			}
			const blob = await pdfRes.blob()
			const url = URL.createObjectURL(blob)
			const a = document.createElement('a')
			a.href = url
			a.download = `invoice-${invoice.invoiceNumber ?? invoiceId}.pdf`
			document.body.appendChild(a)
			a.click()
			a.remove()
			URL.revokeObjectURL(url)

			router.push('/dashboard')
		} catch (err) {
			console.error('save & download error', err)
			alert('Error while saving/downloading PDF. See console.')
		} finally {
			setSaving(false)
		}
	}

	if (!currentBusiness || !invoice) {
		return (
			<div className='p-8 min-h-screen flex items-center justify-center'>
				<Card>
					<CardContent className='pt-6 text-center'>
						<p className='text-neutral-600 dark:text-neutral-400'>
							Loading invoice...
						</p>
					</CardContent>
				</Card>
			</div>
		)
	}

	return (
		<div className='p-8 max-w-6xl mx-auto space-y-8'>
			{/* Header */}
			<div className='flex items-center justify-between flex-wrap gap-6'>
				<div>
					<div className='flex items-center gap-3 mb-2'>
						<div className='w-10 h-10 bg-linear-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center'>
							<FileText className='w-6 h-6 text-white' />
						</div>
						<h1 className='text-3xl font-bold text-neutral-900 dark:text-neutral-50'>
							Create Invoice
						</h1>
					</div>
					<p className='text-neutral-600 dark:text-neutral-400 flex flex-wrap gap-1'>
						Business:{' '}
						<span className='font-semibold text-neutral-900 dark:text-neutral-50'>
							{currentBusiness.name}
						</span>
					</p>
				</div>
				<div className='text-right bg-white dark:bg-neutral-900 px-4 py-3 rounded-lg'>
					<p className='text-xs text-neutral-600 dark:text-neutral-400 mb-1'>
						Invoice Number
					</p>
					<p className='font-mono font-bold text-lg text-neutral-900 dark:text-neutral-50 truncate'>
						{invoice.invoiceNumber}
					</p>
				</div>
			</div>

			{/* Step Indicator */}
			<StepIndicator step={step} />

			{/* Content Card */}
			<Card className='shadow-lg'>
				<CardContent className='pt-8'>
					{step === 1 && (
						<Step1CustomerMeta
							invoice={invoice}
							customers={customers}
							onCustomerChange={handleCustomerChange}
							onMetaChange={handleMetaChange}
						/>
					)}

					{step === 2 && (
						<Step2Items
							invoice={invoice}
							products={products}
							onItemChange={handleItemChange}
							onAddItem={handleAddItem}
							onRemoveItem={handleRemoveItem}
						/>
					)}

					{step === 3 && (
						<Step3TaxesSummary
							invoice={invoice}
							onTaxChange={handleTaxChange}
							onAddTax={handleAddTax}
							onRemoveTax={handleRemoveTax}
						/>
					)}

					{step === 4 && <Step4Preview invoice={invoice} />}
				</CardContent>
			</Card>

			{/* Footer Navigation */}
			<div className='flex flex-wrap gap-2 justify-between items-center bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-4'>
				<Button
					variant='outline'
					onClick={() => {
						if (step === 1) {
							router.push('/dashboard')
						} else {
							goPrev()
						}
					}}
					className={`gap-2${step >= 4 && ' w-full md:w-fit'}`}
				>
					<ChevronLeft className='w-4 h-4' />
					{step === 1 ? 'Cancel' : 'Back'}
				</Button>

				<div className='space-x-3 flex items-center flex-wrap gap-2'>
					{step < 4 && (
						<Button
							onClick={goNext}
							disabled={!canGoNext}
							className='bg-blue-600 hover:bg-blue-700 text-white gap-2'
						>
							Next
							<ChevronRight className='w-4 h-4' />
						</Button>
					)}

					{step === 4 && (
						<>
							{invoice.id ? (
								<DownloadInvoiceButton
									invoiceId={invoice.id}
									invoiceNumber={invoice.invoiceNumber}
									method='pdf'
									redirectToDashboard={true}
									className='gap-2 w-full md:w-fit'
								/>
							) : (
								<Button
									onClick={handleSaveAndDownload}
									disabled={saving}
									className='bg-emerald-600 hover:bg-emerald-700 text-white gap-2 w-full md:w-fit'
								>
									<Download className='w-4 h-4' />
									{saving ? 'Downloading...' : 'Save & Download'}
								</Button>
							)}

							<Button
								onClick={handleSaveDraft}
								className='bg-blue-600 hover:bg-blue-700 text-white gap-2 w-full md:w-fit'
								disabled={saving}
							>
								<Save className='w-4 h-4' />
								{saving ? 'Saving...' : 'Save'}
							</Button>

							<Button
							className='w-full md:w-fit'
								variant='outline'
								onClick={() => router.push('/dashboard')}
							>
								Dashboard
							</Button>
						</>
					)}
				</div>
			</div>
		</div>
	)
}
