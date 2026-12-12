import { listReviews } from '@/lib/admin-content'
import { ReviewsEditor } from './ReviewsEditor'
import { ErrorNotice, missingFirebaseVars, SetupNotice } from '../SetupNotice'
import styles from '../admin.module.css'

export const dynamic = 'force-dynamic'

export default async function AdminReviewsPage() {
  const missing = missingFirebaseVars()
  if (missing.length > 0) {
    return (
      <>
        <h1 className={styles.pageTitle}>Reviews</h1>
        <SetupNotice missing={missing} />
      </>
    )
  }

  const reviews = await listReviews().catch((error: unknown) =>
    error instanceof Error ? error.message : 'Unknown error.'
  )

  if (typeof reviews === 'string') {
    return (
      <>
        <h1 className={styles.pageTitle}>Reviews</h1>
        <ErrorNotice message={reviews} />
      </>
    )
  }

  return <ReviewsEditor initial={reviews} />
}
