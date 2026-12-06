/**
 * @module composables/useValidation
 * Generic form validation.
 */
import { reactive, computed } from "vue"
import { validate } from "@/utils/validators"

/**
 * Rule-driven form validation. Each rule is a validator from `@/utils/validators`; the first failing rule supplies the message.
 *
 * @param {Record<string, Array<(value: *) => {valid: boolean, message: string}>>} rules - Field name to validators.
 * @returns {{errors: object, validateField: Function, validateAll: Function, isValid: import('vue').ComputedRef<boolean>, setFieldError: Function, setErrors: Function, clearErrors: Function}}
 */
export function useValidation(rules) {
    const errors = reactive({})

    Object.keys(rules).forEach(field => {
        errors[field] = ''
    })

    /**
     * Validate one field against its rules and store the first error message.
     *
     * @param {string} field
     * @param {*} value
     * @returns {boolean} `true` if valid.
     */
    function validateField(field, value) {
        const fieldRules = rules[field] || []

        const result = validate(value, fieldRules)
        errors[field] = result.message

        return result.valid
    }

    /**
     * Validate every field in the rules map against `formData`.
     *
     * @param {object} formData
     * @returns {boolean} `true` if all fields are valid.
     */
    function validateAll(formData) {
        let isValid = true

        Object.keys(rules).forEach(field => {
            const fieldRules = rules[field] || []

            const result = validate(formData[field], fieldRules)
            errors[field] = result.message

            if (!result.valid) {
                isValid = false
            }
        })

        return isValid
    }

    const isValid = computed(() =>
        Object.values(errors).every(err => err === '')
    )

    /**
     * Set a field error, e.g. from server validation. Unknown fields are ignored.
     *
     * @param {string} field
     * @param {string} message
     * @returns {void}
     */
    function setFieldError(field, message) {
        if (field in errors) {
            errors[field] = message
        }
    }

    /**
     * Apply a server error map; array messages use the first entry.
     *
     * @param {Record<string, string|string[]>} errorMap
     * @returns {void}
     */
    function setErrors(errorMap) {
        if (!errorMap || typeof errorMap !== 'object') return
        Object.entries(errorMap).forEach(([field, message]) => {
            setFieldError(field, Array.isArray(message) ? message[0] : message)
        })
    }

    /**
     * Reset all field errors to empty strings.
     *
     * @returns {void}
     */
    function clearErrors() {
        Object.keys(rules).forEach(field => {
            errors[field] = ''
        })
    }

    return {
        errors,
        validateField,
        validateAll,
        isValid,
        setFieldError,
        setErrors,
        clearErrors
    }
}
