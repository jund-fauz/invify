// src/app/api/invoices/next-number/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_SERVICE_ROLE = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY

function getSupabase() {
	if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE) {
		return null
	}
	return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE, {
		auth: { persistSession: false },
	})
}

function parseInvoiceSeq(invoiceNumber: string, year: number) {
	// matches INV-2025-0001 or INV-2025-1 (be tolerant)
	const re = new RegExp(`^INV-${year}-(\\d+)$`)
	const m = (invoiceNumber ?? '').match(re)
	if (!m) return null
	const n = parseInt(m[1], 10)
	return Number.isFinite(n) ? n : null
}

export async function GET(req: Request) {
	try {
		const url = new URL(req.url)
		const businessId = url.searchParams.get('business_id')

		if (!businessId) {
			return NextResponse.json(
				{ error: 'Missing business_id parameter' },
				{ status: 400 }
			)
		}

		const supabase = getSupabase()

		// DEV fallback (no supabase): return default
		if (!supabase) {
			const year = new Date().getFullYear()
			return NextResponse.json(
				{ invoiceNumber: `INV-${year}-0001` },
				{ status: 200 }
			)
		}

		const isUUID =
			/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(
				businessId
			)
		if (!isUUID) {
			return NextResponse.json(
				{ error: 'Invalid business_id format' },
				{ status: 400 }
			)
		}

		const year = new Date().getFullYear()
		const prefix = `INV-${year}-`

		// Fetch all invoice numbers for this business with current year prefix
		const { data: rows, error: rowsErr } = await supabase
			.from('invoices')
			.select('invoice_number')
			.eq('business_id', businessId)
			.like('invoice_number', `${prefix}%`)

		if (rowsErr) {
			console.error('error fetching existing invoice numbers', rowsErr)
			return NextResponse.json(
				{ error: 'Failed to fetch invoice numbers' },
				{ status: 500 }
			)
		}

		// Find the highest sequence number
		let maxSeq = 0
		if (Array.isArray(rows)) {
			for (const r of rows) {
				const seq = parseInvoiceSeq(r.invoice_number, year)
				if (seq && seq > maxSeq) maxSeq = seq
			}
		}

		// Generate next sequence number
		const nextSeq = maxSeq + 1
		const nextInvoiceNumber = `${prefix}${String(nextSeq).padStart(4, '0')}`

		return NextResponse.json(
			{ invoiceNumber: nextInvoiceNumber },
			{ status: 200 }
		)
	} catch (err) {
		console.error('GET /api/invoices/next-number unexpected', err)
		return NextResponse.json(
			{ error: 'Unexpected server error' },
			{ status: 500 }
		)
	}
}
