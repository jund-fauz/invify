import { Separator } from './ui/separator'
import { SidebarTrigger } from './ui/sidebar'

export function MainNavbar({ title }: { title: string }) {
	return (
		<nav className='flex items-center my-2 gap-1'>
			<SidebarTrigger className='hover:cursor-pointer hover:bg-(--hover-color)' />
			<Separator
				orientation='vertical'
				className='data-[orientation=vertical]:h-7 mr-2'
			/>
			<h1 className='text-xl'>{title}</h1>
		</nav>
	)
}
