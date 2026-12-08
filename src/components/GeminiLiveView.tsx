import React from 'react';
import { InfinityLiveView, InfinityLiveViewProps } from './InfinityLiveView';

export type GeminiLiveViewProps = InfinityLiveViewProps;

export const GeminiLiveView: React.FC<GeminiLiveViewProps> = (props) => {
  return <InfinityLiveView {...props} />;
};

export { InfinityLiveView };
