import { toast } from 'react-hot-toast'

export const toastSuccess = (message: string) => {
    toast.success(message)
}

export const toastError = (error: any) => {
    const message = error?.message || error || 'Something went wrong'
    toast.error(message)
}
