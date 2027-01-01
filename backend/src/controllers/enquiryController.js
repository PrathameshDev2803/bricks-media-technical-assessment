import { validateEnquiryBody } from '../validators/enquiryValidator.js'
import { createEnquiry } from '../services/enquiryService.js'

export async function handleCreateEnquiry(req, res, next) {
  try {
    const validation = validateEnquiryBody(req.body)

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.spam
          ? 'Unable to process your enquiry at this time.'
          : 'Please correct the highlighted fields.',
        errors: validation.spam ? {} : validation.errors,
      })
    }

    const saved = await createEnquiry(validation.data)

    return res.status(201).json({
      success: true,
      message: 'Enquiry submitted successfully.',
      data: {
        id: saved.id,
        status: saved.status,
        createdAt: saved.created_at,
      },
    })
  } catch (error) {
    return next(error)
  }
}
