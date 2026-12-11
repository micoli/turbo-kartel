import { isLocalHost } from './isLocalHost'

export const debugParams = isLocalHost(location.hostname) ? new URLSearchParams(location.search) : new URLSearchParams()

export const isDebugging = () => debugParams.has('debug')
