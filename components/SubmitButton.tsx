import { useFormStatus } from 'react-dom'
import { Button } from './ui/button'
import { Spinner } from './ui/spinner'
import { ReactNode } from 'react'

export function SubmitButton({ children }: { children: ReactNode }) {
	const { pending } = useFormStatus()

	return (
		<Button
			type='submit'
			disabled={pending}
			className='w-full py-3 rounded-lg text-white transition-all hover:opacity-90 hover:cursor-pointer'
			style={{ backgroundColor: 'var(--primary-color)' }}
		>
			{pending ? (
				<>
					<Spinner /> Processing...
				</>
			) : (
				children
			)}
		</Button>
	)
}
