import { useState } from 'react';
import { Trans } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { spacing } from '@actual-app/components/tokens';
import { View } from '@actual-app/components/view';

import { useSheetValue } from '#hooks/useSheetValue';
import { pushModal } from '#modals/modalsSlice';
import { useDispatch } from '#redux';
import * as bindings from '#spreadsheet/bindings';
import { undo } from '#undo';

type AcceptedBatch = {
  categorized: number;
  /** The uncategorized count the batch should leave behind. */
  countAfter: number;
};

/**
 * How many transactions still need a category, with a Review button that
 * categorizes them in one batch. Uses the same live count as the top bar,
 * so the two numbers always agree.
 */
export function UncategorizedSection() {
  const dispatch = useDispatch();
  const count: number | null = useSheetValue(bindings.uncategorizedCount());
  const [acceptedBatch, setAcceptedBatch] = useState<AcceptedBatch | null>(
    null,
  );

  if (count === null) {
    return null;
  }

  // Offer Undo only while the count is what the batch left. Any other change
  // (including Cmd/Ctrl+Z) hides it, so it can never undo something else.
  const canUndoBatch =
    acceptedBatch !== null && count === acceptedBatch.countAfter;

  const review = () => {
    const countBefore = count;
    dispatch(
      pushModal({
        modal: {
          name: 'review-uncategorized',
          options: {
            onCategorized: categorized =>
              setAcceptedBatch({
                categorized,
                countAfter: countBefore - categorized,
              }),
          },
        },
      }),
    );
  };

  const undoBatch = () => {
    setAcceptedBatch(null);
    undo();
  };

  return (
    <View style={{ gap: spacing.sm }}>
      {canUndoBatch && (
        <output
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
          }}
        >
          <Text>
            {acceptedBatch.categorized === 1 ? (
              <Trans>Categorized 1 transaction</Trans>
            ) : (
              <Trans count={acceptedBatch.categorized}>
                Categorized {{ count: acceptedBatch.categorized }} transactions
              </Trans>
            )}
          </Text>
          <Button variant="normal" onPress={undoBatch}>
            <Trans>Undo</Trans>
          </Button>
        </output>
      )}
      {count <= 0 ? (
        <Text
          data-testid="welcome-back-uncategorized"
          style={{ color: theme.pageTextSubdued }}
        >
          <Trans>All caught up: every transaction has a category.</Trans>
        </Text>
      ) : (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
          }}
        >
          <Text data-testid="welcome-back-uncategorized">
            {count === 1 ? (
              <Trans>1 transaction needs a category</Trans>
            ) : (
              <Trans count={count}>
                {{ count }} transactions need a category
              </Trans>
            )}
          </Text>
          <Button variant="primary" onPress={review}>
            <Trans>Review</Trans>
          </Button>
        </View>
      )}
    </View>
  );
}
