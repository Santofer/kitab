"use client"

import { useState, useCallback, useMemo, useRef } from "react"
import type { EditorNode } from "@/types/editor-nodes"
import type { FormField } from "@/types/editor-nodes"
import { cn } from "@/lib/utils"
import { useSiteContext } from "@/contexts/site-context"

interface ElementFormProps {
  node: EditorNode
  isEditor: boolean
  children?: React.ReactNode
}

export function ElementForm({ node, isEditor }: ElementFormProps) {
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [stepErrors, setStepErrors] = useState<string[]>([])
  const { siteId } = useSiteContext()
  const formRef = useRef<HTMLFormElement>(null)

  const fields = (node.props.formFields || []) as FormField[]
  const submitText = node.props.submitText || "Send"
  const successMessage = node.props.successMessage || "Thank you!"
  const formLayout = (node.props.formLayout as string) || "stacked"
  const webhookUrl = node.props.formWebhookUrl as string | undefined
  const stepLabels = (node.props.formStepLabels as string[] | undefined) || []

  const styles = node.styles

  // Determine colors from parent section/container or own styles
  const textColor = styles.color || "inherit"
  const bgColor = styles.backgroundColor || "transparent"

  // Scoped class for placeholder styling and input theming
  const formClass = useMemo(() => `ns-form-${node.id.slice(0, 8)}`, [node.id])

  // Use currentColor-based theming so inputs adapt to section text color
  const inputStyle: React.CSSProperties = {
    backgroundColor: "color-mix(in srgb, currentColor 10%, transparent)",
    borderColor: "color-mix(in srgb, currentColor 20%, transparent)",
    color: "inherit",
    borderWidth: "1px",
    borderStyle: "solid",
    borderRadius: "8px",
    padding: "8px 12px",
    fontSize: "14px",
    outline: "none",
  }

  // --- Multi-step logic ---

  // Determine if this is a multi-step form: at least one field has formStep defined
  const isMultiStep = useMemo(
    () => fields.some((f) => f.formStep !== undefined && f.formStep > 0),
    [fields]
  )

  // Group fields by step
  const stepFieldsMap = useMemo(() => {
    if (!isMultiStep) return new Map<number, FormField[]>()
    const map = new Map<number, FormField[]>()
    for (const field of fields) {
      const step = field.formStep ?? 0
      if (!map.has(step)) map.set(step, [])
      map.get(step)!.push(field)
    }
    return map
  }, [fields, isMultiStep])

  // Sorted step indices
  const stepIndices = useMemo(
    () => Array.from(stepFieldsMap.keys()).sort((a, b) => a - b),
    [stepFieldsMap]
  )

  const totalSteps = isMultiStep ? stepIndices.length : 1
  const isLastStep = currentStep >= totalSteps - 1

  // Fields for the current step (or all fields if single-step)
  const currentFields = useMemo(() => {
    if (!isMultiStep) return fields
    const stepIndex = stepIndices[currentStep]
    return stepFieldsMap.get(stepIndex) ?? []
  }, [isMultiStep, fields, stepIndices, currentStep, stepFieldsMap])

  // Get label for a step index
  const getStepLabel = useCallback(
    (idx: number): string => {
      if (stepLabels[idx]) return stepLabels[idx]
      return `Step ${idx + 1}`
    },
    [stepLabels]
  )

  // Validate required fields for the current step
  const validateCurrentStep = useCallback((): boolean => {
    if (!formRef.current) return true
    const errors: string[] = []
    for (const field of currentFields) {
      if (!field.required) continue
      const el = formRef.current.elements.namedItem(field.id) as
        | HTMLInputElement
        | HTMLTextAreaElement
        | HTMLSelectElement
        | null
      if (!el) continue
      if (field.type === "checkbox") {
        if (!(el as HTMLInputElement).checked) {
          errors.push(`${field.label || field.id} is required`)
        }
      } else {
        if (!el.value.trim()) {
          errors.push(`${field.label || field.id} is required`)
        }
      }
    }
    setStepErrors(errors)
    return errors.length === 0
  }, [currentFields])

  const handleNext = useCallback(() => {
    if (validateCurrentStep()) {
      setCurrentStep((s) => Math.min(s + 1, totalSteps - 1))
      setStepErrors([])
    }
  }, [validateCurrentStep, totalSteps])

  const handlePrev = useCallback(() => {
    setCurrentStep((s) => Math.max(s - 1, 0))
    setStepErrors([])
  }, [])

  const handleSubmit = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isEditor) return

    // For multi-step forms, validate the last step before submit
    if (isMultiStep && !validateCurrentStep()) return

    setLoading(true)
    setError(null)

    try {
      const formData = new FormData(e.currentTarget)
      const data: Record<string, unknown> = {}

      for (const field of fields) {
        if (field.type === "checkbox") {
          data[field.label || field.id] = formData.get(field.id) === "on"
        } else {
          data[field.label || field.id] = formData.get(field.id) || ""
        }
      }

      const res = await fetch("/api/forms/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId,
          formId: node.id,
          data,
          ...(webhookUrl ? { webhookUrl } : {}),
        }),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => null)
        throw new Error(body?.error || "Submission failed")
      }

      setSubmitted(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }, [isEditor, fields, siteId, node.id, webhookUrl, isMultiStep, validateCurrentStep])

  if (submitted && !isEditor) {
    return (
      <div
        className={cn("text-center py-8", node.className)}
        data-node-id={node.id}
        style={{ color: textColor }}
      >
        <p style={{ fontSize: "18px", fontWeight: 500, color: "#22c55e" }}>{successMessage}</p>
      </div>
    )
  }

  const isInline = formLayout === "inline"

  // Button colors for reuse
  const primaryBg = (node.props.formButtonColor as string) || "var(--primary, #3b82f6)"
  const primaryTextColor = (node.props.formButtonTextColor as string) || "#ffffff"

  // Render a single field
  const renderField = (field: FormField) => (
    <div
      key={field.id}
      style={{
        display: "flex",
        flexDirection: isInline ? "row" : "column",
        gap: isInline ? "0" : "6px",
        flex: isInline ? "1 1 auto" : undefined,
        minWidth: isInline ? "180px" : undefined,
      }}
    >
      {!isInline && field.label && (
        <label style={{ fontSize: "14px", fontWeight: 500, color: "inherit" }}>
          {field.label}
          {field.required && <span style={{ color: "#ef4444", marginLeft: "4px" }}>*</span>}
        </label>
      )}
      {field.type === "textarea" ? (
        <textarea
          name={field.id}
          placeholder={field.placeholder}
          required={field.required}
          style={{ ...inputStyle, minHeight: "100px", resize: "vertical", width: "100%" }}
          disabled={isEditor || loading}
        />
      ) : field.type === "select" ? (
        <select
          name={field.id}
          required={field.required}
          style={{ ...inputStyle, width: "100%" }}
          disabled={isEditor || loading}
        >
          <option value="">{field.placeholder}</option>
          {(field.options || []).map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      ) : field.type === "checkbox" ? (
        <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "inherit" }}>
          <input
            name={field.id}
            type="checkbox"
            required={field.required}
            disabled={isEditor || loading}
            style={{ borderRadius: "4px" }}
          />
          {field.placeholder}
        </label>
      ) : (
        <input
          name={field.id}
          type={field.type}
          placeholder={field.placeholder}
          required={field.required}
          style={{ ...inputStyle, width: "100%" }}
          disabled={isEditor || loading}
        />
      )}
    </div>
  )

  // --- Step indicator component ---
  const renderStepIndicator = () => {
    if (!isMultiStep || totalSteps <= 1) return null
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: "0px",
          width: "100%",
          marginBottom: "24px",
          flexWrap: "wrap",
        }}
      >
        {stepIndices.map((_, idx) => {
          const isActive = idx === currentStep
          const isCompleted = idx < currentStep
          return (
            <div key={idx} style={{ display: "contents" }}>
              {/* Step dot + label */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "6px",
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "13px",
                    fontWeight: 600,
                    transition: "all 0.2s ease",
                    backgroundColor: isActive
                      ? primaryBg
                      : isCompleted
                        ? primaryBg
                        : "color-mix(in srgb, currentColor 15%, transparent)",
                    color: isActive || isCompleted
                      ? primaryTextColor
                      : "inherit",
                    opacity: isActive || isCompleted ? 1 : 0.5,
                  }}
                >
                  {isCompleted ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    idx + 1
                  )}
                </div>
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: isActive ? 600 : 400,
                    color: "inherit",
                    opacity: isActive || isCompleted ? 1 : 0.5,
                    whiteSpace: "nowrap",
                    transition: "all 0.2s ease",
                  }}
                >
                  {getStepLabel(idx)}
                </span>
              </div>
              {/* Connector line (not after last step) */}
              {idx < totalSteps - 1 && (
                <div
                  style={{
                    flex: "1 1 40px",
                    maxWidth: "80px",
                    minWidth: "24px",
                    height: "2px",
                    backgroundColor: idx < currentStep
                      ? primaryBg
                      : "color-mix(in srgb, currentColor 20%, transparent)",
                    alignSelf: "flex-start",
                    marginTop: "15px",
                    transition: "background-color 0.2s ease",
                  }}
                />
              )}
            </div>
          )
        })}
      </div>
    )
  }

  // --- Navigation buttons for multi-step ---
  const renderNavButtons = () => {
    if (!isMultiStep || totalSteps <= 1) return null
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          gap: "12px",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "8px",
          flexWrap: "wrap",
        }}
      >
        {/* Previous button */}
        {currentStep > 0 ? (
          <button
            type="button"
            onClick={handlePrev}
            disabled={isEditor || loading}
            style={{
              borderRadius: "8px",
              backgroundColor: "color-mix(in srgb, currentColor 10%, transparent)",
              padding: "10px 24px",
              fontSize: "14px",
              fontWeight: 500,
              color: "inherit",
              border: "1px solid color-mix(in srgb, currentColor 20%, transparent)",
              cursor: isEditor || loading ? "default" : "pointer",
              transition: "opacity 0.2s",
              opacity: loading ? 0.7 : 1,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            Previous
          </button>
        ) : (
          <div />
        )}
        {/* Next or Submit */}
        {isLastStep ? (
          <button
            type="submit"
            style={{
              borderRadius: "8px",
              backgroundColor: primaryBg,
              padding: "10px 24px",
              fontSize: "14px",
              fontWeight: 500,
              color: primaryTextColor,
              border: "none",
              cursor: isEditor || loading ? "default" : "pointer",
              transition: "opacity 0.2s",
              opacity: loading ? 0.7 : 1,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
            disabled={isEditor || loading}
          >
            {loading ? "Sending..." : submitText}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            disabled={isEditor || loading}
            style={{
              borderRadius: "8px",
              backgroundColor: primaryBg,
              padding: "10px 24px",
              fontSize: "14px",
              fontWeight: 500,
              color: primaryTextColor,
              border: "none",
              cursor: isEditor || loading ? "default" : "pointer",
              transition: "opacity 0.2s",
              opacity: loading ? 0.7 : 1,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            Next
          </button>
        )}
      </div>
    )
  }

  return (
    <form
      ref={formRef}
      style={{
        width: styles.width || "100%",
        maxWidth: styles.maxWidth || (isInline ? "none" : "480px"),
        display: "flex",
        flexDirection: isInline ? "row" : "column",
        gap: isInline ? "8px" : "16px",
        alignItems: isInline ? "flex-end" : undefined,
        flexWrap: isInline ? "wrap" : undefined,
        color: textColor,
        backgroundColor: bgColor,
        borderRadius: styles.borderRadius,
        padding: styles.paddingTop || styles.paddingBottom || styles.paddingLeft || styles.paddingRight
          ? `${styles.paddingTop || "0"} ${styles.paddingRight || "0"} ${styles.paddingBottom || "0"} ${styles.paddingLeft || "0"}`
          : undefined,
        opacity: styles.opacity,
      }}
      className={cn(formClass, node.className)}
      data-node-id={node.id}
      onSubmit={handleSubmit}
    >
      <style>{`
        .${formClass} input::placeholder,
        .${formClass} textarea::placeholder,
        .${formClass} select option[value=""] {
          color: inherit;
          opacity: 0.5;
        }
      `}</style>

      {/* Step indicator for multi-step forms */}
      {renderStepIndicator()}

      {/* For multi-step: render ALL fields but hide non-current ones (preserves form data) */}
      {isMultiStep ? (
        <>
          {fields.map((field) => {
            const fieldStep = field.formStep ?? 0
            const stepIdx = stepIndices.indexOf(fieldStep)
            const isVisible = stepIdx === currentStep
            return (
              <div
                key={field.id}
                style={{
                  display: isVisible ? "flex" : "none",
                  flexDirection: isInline ? "row" : "column",
                  gap: isInline ? "0" : "6px",
                  flex: isInline ? "1 1 auto" : undefined,
                  minWidth: isInline ? "180px" : undefined,
                }}
              >
                {!isInline && field.label && (
                  <label style={{ fontSize: "14px", fontWeight: 500, color: "inherit" }}>
                    {field.label}
                    {field.required && <span style={{ color: "#ef4444", marginLeft: "4px" }}>*</span>}
                  </label>
                )}
                {field.type === "textarea" ? (
                  <textarea
                    name={field.id}
                    placeholder={field.placeholder}
                    required={isVisible ? field.required : false}
                    style={{ ...inputStyle, minHeight: "100px", resize: "vertical", width: "100%" }}
                    disabled={isEditor || loading}
                  />
                ) : field.type === "select" ? (
                  <select
                    name={field.id}
                    required={isVisible ? field.required : false}
                    style={{ ...inputStyle, width: "100%" }}
                    disabled={isEditor || loading}
                  >
                    <option value="">{field.placeholder}</option>
                    {(field.options || []).map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : field.type === "checkbox" ? (
                  <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "inherit" }}>
                    <input
                      name={field.id}
                      type="checkbox"
                      required={isVisible ? field.required : false}
                      disabled={isEditor || loading}
                      style={{ borderRadius: "4px" }}
                    />
                    {field.placeholder}
                  </label>
                ) : (
                  <input
                    name={field.id}
                    type={field.type}
                    placeholder={field.placeholder}
                    required={isVisible ? field.required : false}
                    style={{ ...inputStyle, width: "100%" }}
                    disabled={isEditor || loading}
                  />
                )}
              </div>
            )
          })}

          {/* Validation errors */}
          {stepErrors.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              {stepErrors.map((err, i) => (
                <p key={i} style={{ fontSize: "13px", color: "#ef4444", margin: "0" }}>
                  {err}
                </p>
              ))}
            </div>
          )}

          {/* Navigation buttons (includes submit on last step) */}
          {renderNavButtons()}
        </>
      ) : (
        <>
          {/* Single-step: render all fields normally */}
          {fields.map((field) => renderField(field))}
          <button
            type="submit"
            style={{
              borderRadius: "8px",
              backgroundColor: primaryBg,
              padding: isInline ? "8px 20px" : "10px 24px",
              fontSize: "14px",
              fontWeight: 500,
              color: primaryTextColor,
              border: "none",
              cursor: isEditor || loading ? "default" : "pointer",
              transition: "opacity 0.2s",
              opacity: loading ? 0.7 : 1,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
            disabled={isEditor || loading}
          >
            {loading ? "Sending..." : submitText}
          </button>
        </>
      )}

      {error && !isEditor && (
        <p style={{ fontSize: "13px", color: "#ef4444", margin: isInline ? "4px 0 0" : "0", width: isInline ? "100%" : undefined }}>
          {error}
        </p>
      )}
    </form>
  )
}
