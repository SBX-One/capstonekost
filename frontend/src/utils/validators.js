/**
 * @module utils/validators
 * Composable field validators returning `{ valid, message }`.
 */
import dayjs from 'dayjs'
import { parseApiDate } from './formatters'

/**
 * Check that a value is present (not null/undefined, not blank, not an empty array).
 *
 * Validator contract used across this module: every validator returns `{ valid, message }`,
 * where `message` is `''` when valid.
 * @param {*} value
 * @param {string} [fieldName='This field']
 * @returns {{valid: boolean, message: string}}
 */
export function required(value, fieldName = 'This field') {
    if (
        value === null ||
        value === undefined ||
        value === '' ||
        (typeof value === 'string' && value.trim() === '') ||
        (Array.isArray(value) && value.length === 0)
    ) {
        return {
            valid: false,
            message: `${fieldName} is required.`
        }
    }
    return { valid: true, message: '' }
}

/**
 * Validate an email address against a basic `local@domain.tld` pattern.
 *
 * @param {string} email
 * @returns {{valid: boolean, message: string}}
 */
export function isValidEmail(email) {
    if (!email || typeof email !== 'string') {
        return { valid: false, message: 'Please enter a valid email address.' }
    }

    const cleanEmail = email.trim()
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

    if (!emailRegex.test(cleanEmail)) {
        return {
            valid: false,
            message: 'Please enter a valid email address.'
        }
    }
    return { valid: true, message: '' }
}

/**
 * Require a trimmed string length of at least `min`. `null`/`undefined` fail as required.
 *
 * @param {*} value
 * @param {number} min
 * @param {string} [fieldName='This field']
 * @returns {{valid: boolean, message: string}}
 */
export function minLength(value, min, fieldName = 'This field') {
    if (value === null || value === undefined) {
        return { valid: false, message: `${fieldName} is required.` }
    }

    const stringValue = String(value).trim()
    if (stringValue.length < min) {
        return { valid: false, message: `${fieldName} must be at least ${min} characters.` }
    }
    return { valid: true, message: '' }
}

/**
 * Require a trimmed string length of at most `max`. `null`/`undefined` pass.
 *
 * @param {*} value
 * @param {number} max
 * @param {string} [fieldName='This field']
 * @returns {{valid: boolean, message: string}}
 */
export function maxLength(value, max, fieldName = 'This field') {
    if (value === null || value === undefined) return { valid: true, message: '' }

    const stringValue = String(value).trim()
    if (stringValue.length > max) {
        return {
            valid: false,
            message: `${fieldName} must not exceed ${max} characters.`
        }
    }
    return { valid: true, message: '' }
}

/**
 * Validate a phone number: 9-20 characters of digits, `+`, `-`, or spaces. Empty fails.
 *
 * @param {string|number} phone
 * @returns {{valid: boolean, message: string}}
 */
export function isValidPhone(phone) {
    if (!phone) return { valid: false, message: 'Phone number is required.' }

    const stringPhone = String(phone).trim()
    const phoneRegex = /^[0-9+\-\s]{9,20}$/

    if (!phoneRegex.test(stringPhone)) {
        return {
            valid: false,
            message: 'Please enter a valid phone number (min. 9 digits).'
        }
    }
    return { valid: true, message: '' }
}

/**
 * Require a non-empty value that converts to a number.
 *
 * @param {*} value
 * @param {string} [fieldName='This field']
 * @returns {{valid: boolean, message: string}}
 */
export function isNumeric(value, fieldName = 'This field') {
    if (value === null || value === undefined || value === '') {
        return { valid: false, message: `${fieldName} is required.` }
    }
    if (isNaN(Number(value))) {
        return { valid: false, message: `${fieldName} must be a valid number.` }
    }
    return { valid: true, message: '' }
}

/**
 * Require a numeric value greater than or equal to `min`.
 *
 * @param {*} value
 * @param {number} min
 * @param {string} [fieldName='This field']
 * @returns {{valid: boolean, message: string}}
 */
export function minValue(value, min, fieldName = 'This field') {
    const num = Number(value)
    if (isNaN(num) || num < min) {
        return { valid: false, message: `${fieldName} must be at least ${min}.` }
    }
    return { valid: true, message: '' }
}

/**
 * Require a numeric value less than or equal to `max`. Internal; used by `createAmountRangeValidator`.
 *
 * @param {*} value
 * @param {number} max
 * @param {string} [fieldName='This field']
 * @returns {{valid: boolean, message: string}}
 */
function maxValue(value, max, fieldName = 'This field') {
    const num = Number(value)
    if (isNaN(num) || num > max) {
        return { valid: false, message: `${fieldName} must not exceed ${max}.` }
    }
    return { valid: true, message: '' }
}

/**
 * Build a validator for an amount bounded by `min` and a dynamic maximum.
 * @param {() => number} getMaxAmount - Returns the current maximum.
 * @param {{min: number, fieldName?: string, format?: (n: number) => string, maxLabel?: string}} options
 * @returns {(value: *) => {valid: boolean, message: string}}
 */
export function createAmountRangeValidator(getMaxAmount, {
    min,
    fieldName = 'Payment Amount',
    format = null,
    maxLabel = '',
} = {}) {
    return value => {
        const maxLimit = Number(getMaxAmount?.())
        const hasMax = Number.isFinite(maxLimit)
        const effectiveMin = hasMax ? Math.min(min, maxLimit) : min
        const formatLimit = limit => (format ? format(limit) : String(limit))

        if (Number.isNaN(Number(value))) {
            return { valid: true, message: '' }
        }

        if (!minValue(value, effectiveMin).valid) {
            return {
                valid: false,
                message: `${fieldName} must be at least ${formatLimit(effectiveMin)}.`
            }
        }

        if (hasMax && !maxValue(value, maxLimit).valid) {
            const limitLabel = maxLabel ? `${maxLabel} (${formatLimit(maxLimit)})` : formatLimit(maxLimit)
            return {
                valid: false,
                message: `${fieldName} cannot exceed ${limitLabel}.`
            }
        }

        return { valid: true, message: '' }
    }
}

/**
 * Run validators in order and return the first failure.
 * @param {*} value
 * @param {Array<(value: *) => {valid: boolean, message: string}>} validators
 * @returns {{valid: boolean, message: string}}
 */
export function validate(value, validators) {
    for (const validator of validators) {
        const result = validator(value)
        if (!result.valid) return result
    }
    return { valid: true, message: '' }
}

/**
 * Require a `.webp` file (by MIME type or file name). Uploads are converted by `useImageCompressor` before this check. Internal.
 *
 * @param {File|Blob|null} file
 * @param {string} [fieldName='File']
 * @returns {{valid: boolean, message: string}}
 */
function isWebPFile(file, fieldName = 'File') {
    if (!file) return { valid: true, message: '' }

    if (file.type !== 'image/webp' && !file.name.toLowerCase().endsWith('.webp')) {
        return { valid: false, message: `${fieldName} failed to convert or is not a valid .webp format.` }
    }
    return { valid: true, message: '' }
}

/**
 * Require a file of at least `minSizeKB` kilobytes. Internal.
 *
 * @param {File|Blob|null} file
 * @param {number} [minSizeKB=1]
 * @param {string} [fieldName='File']
 * @returns {{valid: boolean, message: string}}
 */
function minFileSize(file, minSizeKB = 1, fieldName = 'File') {
    if (!file || minSizeKB <= 0) return { valid: true, message: '' }

    const minSizeBytes = minSizeKB * 1024
    if (file.size < minSizeBytes) {
        return { valid: false, message: `${fieldName} must be at least ${minSizeKB}KB.` }
    }
    return { valid: true, message: '' }
}

/**
 * Require a file of at most `maxSizeMB` megabytes. Internal.
 *
 * @param {File|Blob|null} file
 * @param {number} maxSizeMB
 * @param {string} [fieldName='File']
 * @returns {{valid: boolean, message: string}}
 */
function maxFileSize(file, maxSizeMB, fieldName = 'File') {
    if (!file) return { valid: true, message: '' }

    const maxSizeBytes = maxSizeMB * 1024 * 1024
    if (file.size > maxSizeBytes) {
        return { valid: false, message: `${fieldName} must not exceed ${maxSizeMB}MB.` }
    }
    return { valid: true, message: '' }
}

/**
 * Validate an uploaded image list (count, WebP format, per-file size).
 * Each file must be a `File`/`Blob` in WebP format; empty slots are skipped, and a non-array input passes.
 * @param {Array<File|null>} files
 * @param {number} [maxFiles=4]
 * @param {number} [maxSizeMB=2]
 * @param {string} [fieldName='File']
 * @param {number} [minSizeKB=0] - Minimum per-file size.
 * @returns {{valid: boolean, message: string}}
 */
export function validateFileArray(files, maxFiles = 4, maxSizeMB = 2, fieldName = 'File', minSizeKB = 0) {
    if (!files || !Array.isArray(files)) {
        return { valid: true, message: '' }
    }

    const activeFiles = files.filter(Boolean)
    if (activeFiles.length > maxFiles) {
        return { valid: false, message: `Maximum ${maxFiles} ${fieldName}s are allowed.` }
    }

    for (const [index, currentFile] of files.entries()) {
        if (currentFile) {
            if (!(currentFile instanceof File || currentFile instanceof Blob)) {
                return { valid: false, message: `Data in slot ${index + 1} is corrupted or not a valid file.` }
            }

            const slotLabel = `${fieldName} slot ${index + 1}`

            const formatValidation = isWebPFile(currentFile, slotLabel)
            if (!formatValidation.valid) return formatValidation

            if (minSizeKB > 0) {
                const minValidation = minFileSize(currentFile, minSizeKB, slotLabel)
                if (!minValidation.valid) return minValidation
            }

            const sizeValidation = maxFileSize(currentFile, maxSizeMB, slotLabel)
            if (!sizeValidation.valid) return sizeValidation
        }
    }

    return { valid: true, message: '' }
}

/**
 * Require a value that `parseApiDate` can parse. Empty values pass.
 *
 * @param {string|Date|null} value
 * @param {string} [fieldName='Date']
 * @returns {{valid: boolean, message: string}}
 */
export function isValidDate(value, fieldName = 'Date') {
    if (!value) return { valid: true, message: '' }

    if (!parseApiDate(value).isValid()) {
        return { valid: false, message: `${fieldName} is not a valid date format.` }
    }
    return { valid: true, message: '' }
}

/**
 * Reject dates before today (compared at start of day). Empty values pass.
 *
 * @param {string|Date|null} value
 * @param {string} [fieldName='Date']
 * @returns {{valid: boolean, message: string}}
 */
export function minDateToday(value, fieldName = 'Date') {
    if (!value) return { valid: true, message: '' }

    const date = parseApiDate(value).startOf('day')
    const today = dayjs().startOf('day')

    if (!date.isValid() || date.isBefore(today)) {
        return { valid: false, message: `${fieldName} cannot be in the past.` }
    }
    return { valid: true, message: '' }
}

/**
 * Require `value` to be strictly after `compareDate` (same day fails). Passes if either is empty.
 *
 * @param {string|Date|null} value
 * @param {string|Date|null} compareDate
 * @param {string} [fieldName='Date']
 * @param {string} [compareFieldName='previous date']
 * @returns {{valid: boolean, message: string}}
 */
export function isAfterDate(value, compareDate, fieldName = 'Date', compareFieldName = 'previous date') {
    if (!value || !compareDate) return { valid: true, message: '' }

    const date = parseApiDate(value).startOf('day')
    const compare = parseApiDate(compareDate).startOf('day')

    if (date.isBefore(compare) || date.isSame(compare)) {
        return { valid: false, message: `${fieldName} must be strictly after ${compareFieldName}.` }
    }
    return { valid: true, message: '' }
}

/**
 * Require a positive integer. Empty values pass, so pair with `required` for mandatory fields.
 *
 * @param {*} value
 * @param {string} [fieldName='This field']
 * @returns {{valid: boolean, message: string}}
 */
export function isPositiveInteger(value, fieldName = 'This field') {
    if (value === null || value === undefined || value === '') {
        return { valid: true, message: '' }
    }

    const num = Number(value)
    if (!Number.isInteger(num) || num <= 0) {
        return {
            valid: false,
            message: `${fieldName} must be a valid positive integer.`
        }
    }
    return { valid: true, message: '' }
}

/** Alias of {@link isPositiveInteger}; empty values pass. */
export const optionalPositiveInteger = isPositiveInteger

/**
 * Create a validator that accepts only the allowed values (case-insensitive, trimmed). Empty values pass.
 *
 * @param {string[]} allowedValues - Lowercase allowed values.
 * @param {string} message - Error message on failure.
 * @param {{optionalAll?: boolean}} [options] - `optionalAll` also accepts `'all'`.
 * @returns {(value: *) => {valid: boolean, message: string}}
 */
export function oneOf(allowedValues, message, { optionalAll = false } = {}) {
    return v => {
        if (!v || String(v).trim() === '') {
            return { valid: true, message: '' }
        }
        const normalized = String(v).trim().toLowerCase()
        if (optionalAll && normalized === 'all') {
            return { valid: true, message: '' }
        }
        if (!allowedValues.includes(normalized)) {
            return { valid: false, message }
        }
        return { valid: true, message: '' }
    }
}

/**
 * Build rules for a start/end date pair: both required and strict ISO (`YYYY-MM-DD`); the end date must not be before the start date.
 *
 * @param {object} formData - Reactive form read lazily for the start value.
 * @param {{startField?: string, endField?: string}} [options]
 * @returns {Record<string, Array<(value: *) => {valid: boolean, message: string}>>} Rules map for `useValidation`.
 */
export function createDateRangeRules(formData, { startField = 'start_date', endField = 'end_date' } = {}) {
    return {
        [startField]: [
            v => required(v, 'Start Date'),
            v => isStrictIsoDate(v, 'Start Date')
        ],
        [endField]: [
            v => required(v, 'End Date'),
            v => isStrictIsoDate(v, 'End Date'),
            v => isSameOrAfterDate(v, formData[startField], 'End Date', 'Start Date')
        ]
    }
}

/**
 * Require a real calendar date in strict `YYYY-MM-DD` form (rejects e.g. `2026-02-31`). Empty values pass.
 *
 * @param {string} value
 * @param {string} [fieldName='Date']
 * @returns {{valid: boolean, message: string}}
 */
export function isStrictIsoDate(value, fieldName = 'Date') {
    if (!value) return { valid: true, message: '' }

    const raw = String(value).trim()
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw)

    if (!match) {
        return {
            valid: false,
            message: `${fieldName} must be in YYYY-MM-DD format.`
        }
    }

    const year = Number(match[1])
    const month = Number(match[2])
    const day = Number(match[3])
    const parsed = dayjs(`${match[1]}-${match[2]}-${match[3]}`)

    if (
        !parsed.isValid() ||
        parsed.year() !== year ||
        parsed.month() + 1 !== month ||
        parsed.date() !== day
    ) {
        return {
            valid: false,
            message: `${fieldName} is not a valid calendar date.`
        }
    }

    return { valid: true, message: '' }
}

/**
 * Require `value` to be on or after `compareDate`. Passes if either is empty. Internal; used by `createDateRangeRules`.
 *
 * @param {string|Date|null} value
 * @param {string|Date|null} compareDate
 * @param {string} [fieldName='End Date']
 * @param {string} [compareFieldName='Start Date']
 * @returns {{valid: boolean, message: string}}
 */
function isSameOrAfterDate(value, compareDate, fieldName = 'End Date', compareFieldName = 'Start Date') {
    if (!value || !compareDate) return { valid: true, message: '' }

    const target = parseApiDate(String(value).trim()).startOf('day')
    const baseline = parseApiDate(String(compareDate).trim()).startOf('day')

    if (!target.isValid() || !baseline.isValid()) {
        return { valid: true, message: '' }
    }

    if (target.isBefore(baseline)) {
        return {
            valid: false,
            message: `${fieldName} must be on or after ${compareFieldName}.`
        }
    }

    return { valid: true, message: '' }
}