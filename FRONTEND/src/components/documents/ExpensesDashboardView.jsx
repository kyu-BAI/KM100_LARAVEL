import React from 'react';
import { ScrollView } from 'react-native';
import { AnalyticsDashboard } from './AnalyticsDashboard';

export default React.memo(function ExpensesDashboardView({
  filteredItems = [],
  isLight = true,
  isMobile = false,
  activeNav,
  onViewItem,
  onDeleteItem,
  onVisibleItemsChange,
  isAdmin = false
}) {
  const scopeLabel = activeNav?.subCategory || activeNav?.label || '';

  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={true} contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
      <AnalyticsDashboard
        variant="expenses"
        items={filteredItems}
        isLight={isLight}
        isMobile={isMobile}
        scopeLabel={scopeLabel}
        onViewItem={onViewItem}
        onDeleteItem={onDeleteItem}
        onVisibleItemsChange={onVisibleItemsChange}
        isAdmin={isAdmin}
        breakdownLabel="Expenses by Category"
        // dataMapper.js always sets category='Expenses', so prefer the specific source first.
        getBreakdownKey={(it) => it.establishment || it.supplier || it.previewData?.category || it.subCategory || 'Unspecified'}
        rankedLabel="Top Expenses"
        getRankedLabel={(it) => it.title || it.description || it.establishment || it.fileName || 'Expense'}
        getRankedValue={(it) => Number(it.__amount ?? it.amount) || 0}
      />
    </ScrollView>
  );
});
