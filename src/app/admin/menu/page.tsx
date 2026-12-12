import { listCategories, listProducts } from '@/lib/admin-content'
import { isFirebaseConfigured } from '@/lib/firebase'
import { MenuEditor } from './MenuEditor'
import { ErrorNotice, missingFirebaseVars, SetupNotice } from '../SetupNotice'
import styles from '../admin.module.css'

export const dynamic = 'force-dynamic'

export default async function AdminMenuPage() {
  const missing = missingFirebaseVars()

  if (missing.length > 0) {
    return (
      <>
        <h1 className={styles.pageTitle}>Menu</h1>
        <SetupNotice missing={missing} />
      </>
    )
  }

  const loaded = await Promise.all([listProducts(), listCategories()]).catch(
    (error: unknown) => (error instanceof Error ? error.message : 'Unknown error.')
  )

  if (typeof loaded === 'string') {
    return (
      <>
        <h1 className={styles.pageTitle}>Menu</h1>
        <ErrorNotice message={loaded} />
      </>
    )
  }

  const [products, categories] = loaded
  return (
    <MenuEditor
      initialProducts={products}
      initialCategories={categories}
      storageReady={isFirebaseConfigured()}
    />
  )
}
