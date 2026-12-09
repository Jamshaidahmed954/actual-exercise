import { Trans } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { spacing } from '@actual-app/components/tokens';
import { View } from '@actual-app/components/view';

import { useSheetValue } from '#hooks/useSheetValue';
import * as bindings from '#spreadsheet/bindings';

type UncategorizedSectionProps = {
  onReview: () => void;
};

/**
 * How many transactions still need a category. Uses the same live count as
 * the top bar, so the two numbers always agree.
 */
export function UncategorizedSection({ onReview }: UncategorizedSectionProps) {
  const count: number | null = useSheetValue(bindings.uncategorizedCount());

  if (count === null) {
    return null;
  }

  if (count <= 0) {
    return (
      <Text
        data-testid="welcome-back-uncategorized"
        style={{ color: theme.pageTextSubdued }}
      >
        <Trans>All caught up: every transaction has a category.</Trans>
      </Text>
    );
  }

  return (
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
          <Trans count={count}>{{ count }} transactions need a category</Trans>
        )}
      </Text>
      <Button variant="primary" onPress={onReview}>
        <Trans>Review</Trans>
      </Button>
    </View>
  );
}
