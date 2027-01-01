import { isValidEmail } from '../validators/enquiryValidator.js'
import {
  hashPassword,
  validatePasswordStrength,
  verifyPassword,
} from '../utils/password.js'
import {
  buildAdminSessionCookieHeader,
  buildClearAdminSessionCookieHeader,
} from '../utils/adminCookie.js'
import {
  createAdminSession,
  findAdminByEmail,
  findAdminById,
  logAdminActivity,
  revokeOtherSessions,
  revokeSessionByToken,
  updateAdminPassword,
} from '../services/adminAuthService.js'
import {
  getCatalogueAccessById,
  getDashboardStats,
  getEnquiryById,
  getRecentActivity,
  getRecentSubmissions,
  getSubmissionsOverTime,
  isValidUuid,
  listCatalogueAccess,
  listEnquiries,
  updateEnquiryStatus,
} from '../services/adminDataService.js'

const VALID_ENQUIRY_STATUSES = ['New', 'Contacted', 'Resolved']
// Precomputed once at boot so unknown-email logins perform the same scrypt work
// as wrong-password logins (mitigates timing-based account enumeration).
const DUMMY_PASSWORD_HASH = hashPassword('PolkaTimingSafeDummy1')

export async function handleAdminLogin(req, res, next) {
  try {
    const email =
      typeof req.body?.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : ''
    const password =
      typeof req.body?.password === 'string' ? req.body.password : ''

    if (!email || !isValidEmail(email) || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address and password.',
      })
    }

    const admin = await findAdminByEmail(email)
    const passwordOk = verifyPassword(
      password,
      admin ? admin.password_hash : DUMMY_PASSWORD_HASH,
    )

    if (!admin || !passwordOk) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    const session = await createAdminSession(admin.id)

    res.setHeader(
      'Set-Cookie',
      buildAdminSessionCookieHeader(session.token),
    )

    return res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      data: {
        expiresAt: session.expiresAt,
        admin: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
        },
      },
    })
  } catch (error) {
    return next(error)
  }
}

export async function handleAdminLogout(req, res, next) {
  try {
    await revokeSessionByToken(req.admin.token)
    res.setHeader('Set-Cookie', buildClearAdminSessionCookieHeader())
    return res.status(200).json({
      success: true,
      message: 'Signed out successfully.',
    })
  } catch (error) {
    return next(error)
  }
}

export function handleAdminMe(req, res) {
  return res.status(200).json({
    success: true,
    data: {
      id: req.admin.id,
      name: req.admin.name,
      email: req.admin.email,
    },
  })
}

export async function handleChangePassword(req, res, next) {
  try {
    const currentPassword =
      typeof req.body?.currentPassword === 'string'
        ? req.body.currentPassword
        : ''
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword : ''
    const confirmPassword =
      typeof req.body?.confirmPassword === 'string'
        ? req.body.confirmPassword
        : ''

    const errors = {}
    if (!currentPassword) {
      errors.currentPassword = 'Please enter your current password.'
    }
    const strengthErr = validatePasswordStrength(newPassword)
    if (strengthErr) {
      errors.newPassword = strengthErr
    }
    if (!confirmPassword || newPassword !== confirmPassword) {
      errors.confirmPassword = 'New passwords do not match.'
    }
    if (newPassword && currentPassword && newPassword === currentPassword) {
      errors.newPassword =
        'New password must be different from your current password.'
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Please correct the highlighted fields.',
        errors,
      })
    }

    const admin = await findAdminById(req.admin.id)
    if (!admin || !verifyPassword(currentPassword, admin.password_hash)) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect.',
        errors: { currentPassword: 'Current password is incorrect.' },
      })
    }

    const newHash = hashPassword(newPassword)
    await updateAdminPassword(admin.id, newHash)
    await revokeOtherSessions(admin.id, req.admin.token)
    await logAdminActivity({
      adminId: admin.id,
      entityType: 'auth',
      action: 'password_changed',
      summary: `Password updated by ${admin.name}`,
    })

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    })
  } catch (error) {
    return next(error)
  }
}

export async function handleDashboardStats(req, res, next) {
  try {
    const data = await getDashboardStats(req.query.range)
    return res.status(200).json({ success: true, data })
  } catch (error) {
    return next(error)
  }
}

export async function handleSubmissionsOverTime(req, res, next) {
  try {
    const data = await getSubmissionsOverTime(req.query.range)
    return res.status(200).json({ success: true, data })
  } catch (error) {
    return next(error)
  }
}

export async function handleRecentSubmissions(req, res, next) {
  try {
    const items = await getRecentSubmissions({
      type: req.query.type,
      limit: req.query.limit,
    })
    return res.status(200).json({ success: true, data: { items } })
  } catch (error) {
    return next(error)
  }
}

export async function handleRecentActivity(req, res, next) {
  try {
    const items = await getRecentActivity(req.query.limit)
    return res.status(200).json({ success: true, data: { items } })
  } catch (error) {
    return next(error)
  }
}

export async function handleListEnquiries(req, res, next) {
  try {
    const data = await listEnquiries({
      q: req.query.q,
      status: req.query.status,
      from: req.query.from,
      to: req.query.to,
      page: req.query.page,
      limit: req.query.limit,
    })
    return res.status(200).json({ success: true, data })
  } catch (error) {
    return next(error)
  }
}

export async function handleGetEnquiry(req, res, next) {
  try {
    const { id } = req.params
    if (!isValidUuid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid enquiry ID format.',
      })
    }

    const enquiry = await getEnquiryById(id)
    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found.',
      })
    }

    return res.status(200).json({ success: true, data: enquiry })
  } catch (error) {
    return next(error)
  }
}

export async function handleUpdateEnquiryStatus(req, res, next) {
  try {
    const { id } = req.params
    const status =
      typeof req.body?.status === 'string' ? req.body.status.trim() : ''

    if (!isValidUuid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid enquiry ID format.',
      })
    }

    if (!VALID_ENQUIRY_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be New, Contacted, or Resolved.',
      })
    }

    const updated = await updateEnquiryStatus(id, status)
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found.',
      })
    }

    if (updated.previousStatus !== status) {
      const verb =
        status === 'Resolved'
          ? `Enquiry resolved for ${updated.enquiry.name}`
          : `Enquiry for ${updated.enquiry.name} marked as ${status}`
      await logAdminActivity({
        adminId: req.admin.id,
        entityType: 'enquiry',
        entityId: updated.enquiry.id,
        action: 'status_changed',
        summary: verb,
      })
    }

    return res.status(200).json({
      success: true,
      message: `Enquiry status updated to ${status}.`,
      data: updated.enquiry,
    })
  } catch (error) {
    return next(error)
  }
}

export async function handleListCatalogueAccess(req, res, next) {
  try {
    const data = await listCatalogueAccess({
      q: req.query.q,
      from: req.query.from,
      to: req.query.to,
      page: req.query.page,
      limit: req.query.limit,
    })
    return res.status(200).json({ success: true, data })
  } catch (error) {
    return next(error)
  }
}

export async function handleGetCatalogueAccess(req, res, next) {
  try {
    const { id } = req.params
    if (!isValidUuid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid catalogue request ID format.',
      })
    }

    const record = await getCatalogueAccessById(id)
    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Catalogue access request not found.',
      })
    }

    return res.status(200).json({ success: true, data: record })
  } catch (error) {
    return next(error)
  }
}
