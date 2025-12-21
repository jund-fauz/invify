// src/context/BusinessContext.tsx
'use client'

import React, {
	createContext,
	useContext,
	useEffect,
	useMemo,
	useState,
} from 'react'
import type { Business, Customer, Product } from '@/lib/types'
import { getSupabaseClient } from '@/lib/supabaseClient'

type BusinessContextValue = {
	businesses: Business[]
	currentBusiness: Business | null
	setCurrentBusinessId: (id: string | null) => void

	customers: Customer[]
	products: Product[]

	addCustomer: (input: Omit<Customer, 'id'>) => Promise<Customer>
	editCustomer: (input: Customer) => Promise<Customer>
	deleteCustomer: (id: string) => void
	addProduct: (input: Omit<Product, 'id'>) => Promise<Product>

	refresh: () => Promise<void>
	loading: boolean
}

const BusinessContext = createContext<BusinessContextValue | undefined>(
	undefined
)

export function BusinessProvider({ children }: { children: React.ReactNode }) {
	let supabase = null
	try {
		supabase = getSupabaseClient()
	} catch (e) {
		// running without supabase config (dev without env)
		supabase = null
	}

	const [loading, setLoading] = useState(false)

	// start empty — we'll populate from Supabase if available
	const [businesses, setBusinesses] = useState<Business[]>([])
	const [allCustomers, setAllCustomers] = useState<Customer[]>([])
	const [allProducts, setAllProducts] = useState<Product[]>([])

	const [currentBusinessId, setCurrentBusinessId] = useState<string | null>(
		null
	)

	const mapBusinessRow = (row: any): Business => ({
		id: row.id,
		ownerId: row.owner_id ?? row.ownerId ?? '',
		name: row.name,
		logoUrl: row.logo_url ?? row.logoUrl ?? null,
		address: row.address ?? null,
		email: row.email ?? null,
		phone: row.phone ?? null,
		taxId: row.tax_id ?? row.taxId ?? null,
		bankName: row.bank_name ?? row.bankName ?? null,
		bankAccountNumber: row.bank_account_number ?? row.bankAccountNumber ?? null,
		bankAccountName: row.bank_account_name ?? row.bankAccountName ?? null,
		currency: row.currency ?? 'IDR',
	})

	const mapCustomerRow = (row: any): Customer => ({
		id: row.id,
		businessId: row.business_id ?? row.businessId,
		name: row.name,
		type: row.type,
		email: row.email ?? null,
		phone: row.phone ?? null,
		address: row.address ?? null,
		taxId: row.tax_id ?? row.taxId ?? null,
	})

	const mapProductRow = (row: any): Product => ({
		id: row.id,
		businessId: row.business_id ?? row.businessId,
		name: row.name,
		description: row.description ?? null,
		unitPrice: Number(row.unit_price ?? row.unitPrice ?? 0),
	})

	const refresh = async () => {
		if (!supabase) return
		setLoading(true)
		try {
			const [
				{ data: bData, error: bErr },
				{ data: cData, error: cErr },
				{ data: pData, error: pErr },
			] = await Promise.all([
				supabase.from('businesses').select('*'),
				supabase.from('customers').select('*').is('deleted_at', null),
				supabase.from('products').select('*'),
			])

			if (!bErr && Array.isArray(bData)) {
				const mapped = bData.map(mapBusinessRow)
				setBusinesses(mapped)
				if (!currentBusinessId && mapped.length > 0)
					setCurrentBusinessId(mapped[0].id)
			}
			if (!cErr && Array.isArray(cData)) {
				setAllCustomers(cData.map(mapCustomerRow))
			}
			if (!pErr && Array.isArray(pData)) {
				setAllProducts(pData.map(mapProductRow))
			}
		} catch (err) {
			console.error('BusinessProvider.refresh error', err)
		} finally {
			setLoading(false)
		}
	}

	useEffect(() => {
		if (supabase) refresh()
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [!!supabase])

	const currentBusiness = useMemo(
		() =>
			currentBusinessId
				? businesses.find((b) => b.id === currentBusinessId) ?? null
				: null,
		[businesses, currentBusinessId]
	)

	const customers = useMemo(
		() =>
			currentBusiness
				? allCustomers.filter((c) => c.businessId === currentBusiness.id)
				: [],
		[allCustomers, currentBusiness]
	)

	const products = useMemo(
		() =>
			currentBusiness
				? allProducts.filter((p) => p.businessId === currentBusiness.id)
				: [],
		[allProducts, currentBusiness]
	)

	const addCustomer = async (
		input: Omit<Customer, 'id'>
	): Promise<Customer> => {
		const payload = {
			business_id: (input as any).businessId ?? input.businessId,
			name: input.name,
			type: input.type,
			email: input.email ?? null,
			phone: input.phone ?? null,
			address: input.address ?? null,
			tax_id: (input as any).taxId ?? input.taxId ?? null,
		}

		if (!supabase) {
			const local: Customer = {
				id: crypto.randomUUID(),
				...payload,
			} as unknown as Customer
			setAllCustomers((s) => [...s, local])
			return local
		}

		const { data, error } = await supabase
			.from('customers')
			.insert(payload)
			.select()
			.single()
		if (error) {
			console.error('addCustomer supabase error', error)
			throw error
		}
		const created = mapCustomerRow(data)
		setAllCustomers((prev) => [...prev, created])
		return created
	}

	const editCustomer = async (input: Customer): Promise<Customer> => {
		const payload = {
			id: input.id,
			business_id: (input as any).businessId ?? input.businessId,
			name: input.name,
			type: input.type,
			email: input.email ?? null,
			phone: input.phone ?? null,
			address: input.address ?? null,
			tax_id: (input as any).taxId ?? input.taxId ?? null,
		}

		if (!supabase) {
			setAllCustomers((s) =>
				s.map((c) => (c.id === payload.id ? { ...c, ...payload } : c))
			)
			return payload as unknown as Customer
		}

		const { data, error } = await supabase
			.from('customers')
			.update(payload)
			.eq('id', payload.id)
			.select()
			.single()
		if (error) {
			console.error('editCustomer supabase error', error)
			throw error
		}
		const created = mapCustomerRow(data)
		setAllCustomers((prev) =>
			prev.map((c) => (c.id === payload.id ? { ...c, ...payload } : c))
		)
		return created
	}

	const deleteCustomer = async (id: string) => {
		if (!supabase) {
			setAllCustomers((s) => s.filter((c) => c.id !== id))
			return
		}

		const { data } = await supabase
			.from('invoices')
			.select('id')
			.eq('customer_id', id)

		if (data && data.length > 0) {
			const { error } = await supabase
				.from('customers')
				.update({ deleted_at: new Date().toISOString() })
				.eq('id', id)
      if (error) {
				console.error('deleteCustomer supabase error', error)
				throw error
			}
		} else {
			const { error } = await supabase.from('customers').delete().eq('id', id)
			if (error) {
				console.error('deleteCustomer supabase error', error)
				throw error
			}
		}
		setAllCustomers((prev) => prev.filter((c) => c.id !== id))
	}

	const addProduct = async (input: Omit<Product, 'id'>): Promise<Product> => {
		const payload = {
			business_id: (input as any).businessId ?? input.businessId,
			name: input.name,
			description: input.description ?? null,
			unit_price: (input as any).unitPrice ?? input.unitPrice ?? 0,
		}

		if (!supabase) {
			const local: Product = { id: crypto.randomUUID(), ...input } as Product
			setAllProducts((s) => [...s, local])
			return local
		}

		const { data, error } = await supabase
			.from('products')
			.insert(payload)
			.select()
			.single()
		if (error) {
			console.error('addProduct supabase error', error)
			throw error
		}
		const created = mapProductRow(data)
		setAllProducts((prev) => [...prev, created])
		return created
	}

	const value: BusinessContextValue = {
		businesses,
		currentBusiness,
		setCurrentBusinessId: (id: string | null) => setCurrentBusinessId(id),
		customers,
		products,
		addCustomer,
		editCustomer,
		deleteCustomer,
		addProduct,
		refresh,
		loading,
	}

	return (
		<BusinessContext.Provider value={value}>
			{children}
		</BusinessContext.Provider>
	)
}

export function useBusinessContext() {
	const ctx = useContext(BusinessContext)
	if (!ctx)
		throw new Error('useBusinessContext must be used within BusinessProvider')
	return ctx
}
