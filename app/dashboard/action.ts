'use client'

import { supabase } from '@/lib/supabase'

export async function createOrganization(prevState: any, formData: FormData) {
	const { data, error } = await supabase
		.from('organization')
		.insert({ name: formData.get('name') })
		.select('name')
	return {
		...prevState,
		data,
		error: error ? error.message : null,
	}
}
