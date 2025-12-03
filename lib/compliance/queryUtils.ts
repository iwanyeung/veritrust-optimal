import { QueryCondition } from '@/components/compliance/QueryBuilder';
import { DatabaseRecord } from '@/app/compliance/database/page';

/**
 * 将查询条件转换为数据筛选函数
 */
export function buildQueryFilter(conditions: QueryCondition[]) {
  return (record: DatabaseRecord): boolean => {
    if (conditions.length === 0) return true;

    // 处理第一个条件
    let result = evaluateCondition(record, conditions[0]);

    // 处理后续条件，根据逻辑连接符组合
    for (let i = 1; i < conditions.length; i++) {
      const condition = conditions[i];
      const conditionResult = evaluateCondition(record, condition);
      const logic = conditions[i - 1].logic || 'AND';

      if (logic === 'AND') {
        result = result && conditionResult;
      } else {
        result = result || conditionResult;
      }
    }

    return result;
  };
}

/**
 * 评估单个条件是否匹配记录
 */
function evaluateCondition(record: DatabaseRecord, condition: QueryCondition): boolean {
  const { field, operator, value } = condition;

  if (!value || value.trim() === '') {
    return true; // 空值条件视为匹配
  }

  let fieldValue: string | number | undefined;

  switch (field) {
    case 'Jurisdiction':
      fieldValue = record.jurisdiction;
      break;
    case 'Risk Level':
      fieldValue = record.riskScore;
      break;
    case 'Status':
      fieldValue = record.status;
      break;
    case 'Data Source':
      fieldValue = record.dataSource;
      break;
    case 'Last Updated':
      fieldValue = new Date(record.lastUpdated).getTime();
      break;
    default:
      return true;
  }

  if (fieldValue === undefined) {
    return false;
  }

  // 根据操作符进行匹配
  switch (operator) {
    case 'Equals':
      if (field === 'Risk Level' || field === 'Last Updated') {
        return Number(fieldValue) === Number(value);
      }
      return String(fieldValue).toLowerCase() === String(value).toLowerCase();

    case 'Contains':
      return String(fieldValue).toLowerCase().includes(String(value).toLowerCase());

    case 'Greater Than':
      return Number(fieldValue) > Number(value);

    case 'Less Than':
      return Number(fieldValue) < Number(value);

    case 'Is Not':
      if (field === 'Risk Level' || field === 'Last Updated') {
        return Number(fieldValue) !== Number(value);
      }
      return String(fieldValue).toLowerCase() !== String(value).toLowerCase();

    default:
      return true;
  }
}

/**
 * 将查询条件转换为可读的查询描述
 */
export function formatQueryDescription(conditions: QueryCondition[]): string {
  if (conditions.length === 0) {
    return 'No conditions';
  }

  return conditions
    .map((condition, index) => {
      const part = `${condition.field} ${condition.operator} "${condition.value || 'empty'}"`;
      if (index < conditions.length - 1) {
        return `${part} ${condition.logic || 'AND'}`;
      }
      return part;
    })
    .join(' ');
}

