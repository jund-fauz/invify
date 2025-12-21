// src/components/invoices/Step2Items.tsx
'use client'

import type { DiscountMode, InvoiceItem, InvoiceState } from '@/lib/types'
import { useBusinessContext } from '@/context/BusinessContext'
import { formatCurrencyIDR } from '@/lib/format'
import {
	formatNumberToRupiahInput,
	parseRupiahToNumber,
} from '@/lib/rupiahInput'

type Props = {
	invoice: InvoiceState
	products: ReturnType<typeof useBusinessContext>['products']
	onItemChange: (id: string, patch: Partial<InvoiceItem>) => void
	onAddItem: () => void
	onRemoveItem: (id: string) => void
}

export function Step2Items({
	invoice,
	products,
	onItemChange,
	onAddItem,
	onRemoveItem,
}: Props) {
	const handleDiscountModeChange = (
		item: InvoiceItem,
		mode: DiscountMode | ''
	) => {
		if (!mode) {
			// hapus diskon
			onItemChange(item.id, {
				discountMode: undefined,
				discountPercent: null,
				discountValue: null,
			})
			return
		}

		// set mode baru, biarkan recalculateInvoice yang hitung nilai
		onItemChange(item.id, {
			discountMode: mode,
			// kalau sebelumnya belum ada, inisialisasi kecil
			discountPercent:
				mode === 'percent'
					? item.discountPercent ?? 0
					: item.discountPercent ?? null,
			discountValue:
				mode === 'value' ? item.discountValue ?? 0 : item.discountValue ?? null,
		})
	}

	return (
		<div className='space-y-4'>
			<div className='flex justify-between items-center'>
				<h2 className='font-semibold text-lg'>Item</h2>
				<button
					type='button'
					onClick={onAddItem}
					className='px-3 py-1.5 rounded-lg border text-sm'
				>
					+ Add Item
				</button>
			</div>

			<div className='overflow-x-auto'>
				<table className='min-w-full text-sm border'>
					<thead className='bg-gray-50'>
						<tr>
							<th className='border px-2 py-1 text-left w-[260px]'>
								Description
							</th>
							<th className='border px-2 py-1 text-right w-20'>Qty</th>
							<th className='border px-2 py-1 text-right w-[120px]'>Price</th>
							<th className='border px-2 py-1 text-right w-40'>Discount</th>
							<th className='border px-2 py-1 text-right w-[120px]'>Total</th>
							<th className='border px-2 py-1 w-[60px]' />
						</tr>
					</thead>
					<tbody>
						{invoice.items.map((item: InvoiceItem) => {
							const mode: DiscountMode | '' = item.discountMode ?? ''

							const discountPercentFromValue =
								item.lineSubtotal > 0
									? ((item.discountValue ?? 0) / item.lineSubtotal) * 100
									: 0

							const descriptionError = !item.description.trim()
							const quantityError = item.quantity <= 0

							return (
								<tr key={item.id}>
									{/* Deskripsi + pilih dari produk */}
									<td className='border px-2 py-1 align-top'>
										<input
											type='text'
											className={`w-full border rounded px-2 py-1 mb-1 ${
												descriptionError ? 'border-red-400' : ''
											}`}
											placeholder='Item Description'
											value={item.description}
											onChange={(e) =>
												onItemChange(item.id, {
													description: e.target.value,
												})
											}
										/>
										{descriptionError && (
											<p className='text-[11px] text-red-500'>
												Description is required.
											</p>
										)}

										{products.length > 0 && (
											<select
												className='w-full border rounded px-2 py-1 text-xs text-gray-600 mt-1'
												defaultValue=''
												onChange={(e) => {
													const prod = products.find(
														(p) => p.id === e.target.value
													)
													if (prod) {
														onItemChange(item.id, {
															productId: prod.id,
															description: prod.name,
															unitPrice: prod.unitPrice,
														})
													}
												}}
											>
												<option value=''>Choose from products/services…</option>
												{products.map((p) => (
													<option key={p.id} value={p.id}>
														{p.name} ({formatCurrencyIDR(p.unitPrice)})
													</option>
												))}
											</select>
										)}
									</td>

									{/* Qty */}
									<td className='border px-2 py-1 align-top text-right'>
										<input
											type='number'
											min={0}
											className={`w-20 border rounded px-2 py-1 text-right ${
												quantityError ? 'border-red-400' : ''
											}`}
											value={item.quantity}
											onChange={(e) =>
												onItemChange(item.id, {
													quantity: Number(e.target.value) || 0,
												})
											}
										/>
										{quantityError && (
											<p className='mt-1 text-[11px] text-red-500 text-left'>
												Qty harus lebih dari 0.
											</p>
										)}
									</td>

									{/* Harga */}
									<td className='border px-2 py-1 align-top text-right'>
										<input
											type='text'
											inputMode='numeric'
											className='w-28 border rounded px-2 py-1 text-right'
											value={formatNumberToRupiahInput(item.unitPrice)}
											onChange={(e) =>
												onItemChange(item.id, {
													unitPrice: parseRupiahToNumber(e.target.value),
												})
											}
										/>
									</td>

									{/* Diskon */}
									<td className='border px-2 py-1 align-top'>
										<div className='flex flex-col gap-1'>
											<select
												className='border rounded px-2 py-1 text-xs'
												value={mode}
												onChange={(e) =>
													handleDiscountModeChange(
														item,
														e.target.value as DiscountMode | ''
													)
												}
											>
												<option value=''>No Discount</option>
												<option value='percent'>Percent (%)</option>
												<option value='value'>Nominal</option>
											</select>

											{mode === 'percent' && (
												<div className='flex items-center gap-1'>
													<input
														type='number'
														min={0}
														max={100}
														className='w-20 border rounded px-2 py-1 text-right text-xs'
														value={item.discountPercent ?? 0}
														onChange={(e) =>
															onItemChange(item.id, {
																discountMode: 'percent',
																discountPercent: Number(e.target.value) || 0,
															})
														}
													/>
													<span className='text-xs text-gray-600'>%</span>
													<span className='ml-auto text-xs text-gray-500'>
														{formatCurrencyIDR(item.discountValue ?? 0)}
													</span>
												</div>
											)}

											{mode === 'value' && (
												<div className='flex items-center gap-1'>
													<input
														type='text'
														inputMode='numeric'
														className='w-24 border rounded px-2 py-1 text-right text-xs'
														value={formatNumberToRupiahInput(
															item.discountValue ?? 0
														)}
														onChange={(e) =>
															onItemChange(item.id, {
																discountMode: 'value',
																discountValue: parseRupiahToNumber(
																	e.target.value
																),
															})
														}
													/>
													<span className='ml-auto text-xs text-gray-500'>
														{item.lineSubtotal > 0
															? `${discountPercentFromValue.toFixed(1)}%`
															: ''}
													</span>
												</div>
											)}
										</div>
									</td>

									{/* Total */}
									<td className='border px-2 py-1 align-top text-right'>
										{formatCurrencyIDR(item.lineTotal)}
									</td>

									{/* Hapus */}
									<td className='border px-2 py-1 align-top text-center'>
										<button
											type='button'
											onClick={() => onRemoveItem(item.id)}
											className='text-xs text-red-500'
										>
											Delete
										</button>
									</td>
								</tr>
							)
						})}

						{invoice.items.length === 0 && (
							<tr>
								<td
									className='border px-2 py-4 text-center text-gray-500'
									colSpan={6}
								>
									Belum ada item. Tambahkan minimal satu item.
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>

			<div className='text-right text-sm text-gray-600 space-y-1'>
				<p>
					Subtotal:{' '}
					<span className='font-semibold'>
						{formatCurrencyIDR(invoice.subtotal)}
					</span>
				</p>
				<p>
					Total discount:{' '}
					<span className='font-semibold'>
						{formatCurrencyIDR(invoice.totalDiscount)}
					</span>
				</p>
			</div>
		</div>
	)
}
