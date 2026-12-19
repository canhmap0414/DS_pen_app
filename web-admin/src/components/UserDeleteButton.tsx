import { DeleteOutlined } from '@ant-design/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { App, Button, Popconfirm } from 'antd'
import { useTranslation } from 'react-i18next'
import { userApi, type AdminUser } from '../api/client'
import { useErrorText } from '../hooks/useErrorText'

export default function UserDeleteButton({
  user,
  compact = false,
  onDeleted,
}: {
  user: AdminUser
  compact?: boolean
  onDeleted?: () => void
}) {
  const { t } = useTranslation()
  const { message } = App.useApp()
  const queryClient = useQueryClient()
  const errorText = useErrorText()

  const remove = useMutation({
    mutationFn: () => userApi.remove(user.id),
    onSuccess: () => {
      message.success(t('common.deleted'))
      onDeleted?.()
      void queryClient.invalidateQueries({ queryKey: ['users'] })
      void queryClient.invalidateQueries({ queryKey: ['products'] })
      void queryClient.invalidateQueries({ queryKey: ['product'] })
    },
    onError: (err) => message.error(errorText(err)),
  })

  // The API refuses to delete admin accounts.
  if (user.role === 'admin') return null

  return (
    // Keeps clicks (including those in the popup) from opening the table row.
    <span onClick={(e) => e.stopPropagation()}>
      <Popconfirm
        title={t('users.deleteConfirm', { name: user.username })}
        description={<div style={{ maxWidth: 280 }}>{t('users.deleteHint')}</div>}
        okText={t('common.yes')}
        cancelText={t('common.no')}
        onConfirm={() => remove.mutate()}
      >
        <Button
          size={compact ? 'small' : undefined}
          danger
          icon={<DeleteOutlined />}
          loading={remove.isPending}
          aria-label={t('common.delete')}
          data-testid={`user-delete-${user.id}`}
        >
          {compact ? null : t('common.delete')}
        </Button>
      </Popconfirm>
    </span>
  )
}
