/**
 * Simple module-level save endpoint override.
 * Used by the template editor to redirect auto-save to the template API
 * instead of the default page save endpoint.
 */

let _saveEndpoint: string | null = null

export function getSaveEndpoint(): string | null {
  return _saveEndpoint
}

export function setSaveEndpoint(endpoint: string | null) {
  _saveEndpoint = endpoint
}
