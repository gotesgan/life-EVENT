'use client';

import { useRouter } from 'next/navigation';
import { Lock, LockOpen, MoreHorizontal, UserX } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/shadcn/dropdown-menu';
import { confirmAction, confirmWithReason } from './confirm';
import { patchJson, notifyError, notifySuccess } from './api';
import { USER_STATUS_LABELS, labelFor } from './status';

export interface CustomerModerationControlProps {
  userId: string;
  name: string;
  status: string;
  role: string;
  /** True when this row is the signed-in administrator's own account. */
  isSelf: boolean;
  onDone?: () => void;
}

const SUSPEND_REASONS = [
  'Suspected spam or abuse',
  'Duplicate account',
  'Payment or fraud concern',
  'Requested by the customer',
];

/**
 * Suspend / reactivate / deactivate for one account.
 *
 * **Disabled for your own account and for other administrators.** The service
 * refuses both (`adminUpdateCustomerStatus`), so offering them would be a
 * control whose only possible outcome is an error. Explaining the refusal in
 * place is more useful than a menu that fails.
 */
export function CustomerModerationControl({
  userId,
  name,
  status,
  role,
  isSelf,
  onDone,
}: CustomerModerationControlProps) {
  const router = useRouter();

  const done = () => {
    if (onDone) onDone();
    else router.refresh();
  };

  async function setStatus(next: 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED', reason: string) {
    await patchJson(`/api/admin/customers/${userId}`, { status: next, reason });
    notifySuccess(
      `${name} is now ${labelFor(USER_STATUS_LABELS, next).toLowerCase()}.`,
      'Account updated',
    );
    done();
  }

  const blocked = isSelf || role === 'ADMIN';

  if (blocked) {
    const explanation = isSelf
      ? 'This is your own account. Ask another administrator to change it.'
      : 'Administrator accounts cannot be moderated here.';

    return (
      <Button
        variant="ghost"
        size="icon-sm"
        disabled
        aria-label={`Moderation actions for ${name}`}
        title={explanation}
      >
        <MoreHorizontal className="size-4" />
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Moderation actions for ${name}`}
          title={`Moderation actions for ${name}`}
        >
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        {status !== 'ACTIVE' ? (
          <DropdownMenuItem
            onSelect={() =>
              confirmWithReason({
                title: `Reactivate ${name}?`,
                body: `The account regains access immediately. ${
                  status === 'SUSPENDED'
                    ? 'A suspension is lifted the moment the account is active again.'
                    : 'A deactivated account is restored rather than recreated.'
                }`,
                confirmLabel: 'Reactivate account',
                reasonLabel: 'Reason for reactivating',
                danger: false,
                requireReason: false,
                onConfirm: (reason) => setStatus('ACTIVE', reason),
              })
            }
          >
            <LockOpen className="size-4" aria-hidden />
            Reactivate
          </DropdownMenuItem>
        ) : null}

        {status !== 'SUSPENDED' ? (
          <DropdownMenuItem
            onSelect={() =>
              confirmWithReason({
                title: `Suspend ${name}?`,
                body: 'Suspending blocks sign-in and every authenticated page immediately. It is reversible.',
                confirmLabel: 'Suspend account',
                reasonOptions: SUSPEND_REASONS,
                onConfirm: (reason) => setStatus('SUSPENDED', reason),
              })
            }
          >
            <Lock className="size-4" aria-hidden />
            Suspend account
          </DropdownMenuItem>
        ) : null}

        {status !== 'DEACTIVATED' ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onSelect={() =>
                confirmAction({
                  title: `Deactivate ${name}?`,
                  body: (
                    <p className="text-sm leading-relaxed">
                      Deactivating records the account as closed. Their enquiries stay in the back
                      office, but the account can no longer sign in and is treated as inactive
                      everywhere.
                    </p>
                  ),
                  confirmLabel: 'Deactivate account',
                  onConfirm: () =>
                    setStatus('DEACTIVATED', 'Deactivated by an administrator').catch(
                      (error: unknown) => notifyError(error, 'Account not updated'),
                    ),
                })
              }
            >
              <UserX className="size-4" aria-hidden />
              Deactivate account
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
