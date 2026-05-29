/** 关系阶段枚举 */
export enum RelationStage {
  /** 初识 */
  S0 = "S0",
  /** 熟悉 */
  S1 = "S1",
  /** 暧昧 */
  S2 = "S2",
  /** 轻依赖 */
  S3 = "S3",
}

/** 状态转换条件字段 */
export interface TransitionCondition {
  field: string;
  operator: "gte" | "eq" | "lte";
  value: number | boolean | string;
}

/** 状态转换规则 */
export interface StateTransitionRule {
  from: RelationStage;
  to: RelationStage;
  conditions: TransitionCondition[];
}

/** 阶段影响 */
export interface StageImpact {
  tone: string;
  initiative: number;
  attachment: string;
  responseDelay: [number, number];
}
