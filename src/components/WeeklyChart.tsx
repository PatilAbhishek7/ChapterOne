import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Rect, Line, Text as SvgText } from 'react-native-svg';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Colors, Typography, Spacing, BorderRadius } from '../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - Spacing.lg * 2 - Spacing.xxl * 2;
const CHART_HEIGHT = 160;

interface WeeklyChartProps {
  data: number[];
  title?: string;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const WeeklyChart: React.FC<WeeklyChartProps> = ({
  data = [0, 0, 0, 0, 0, 0, 0],
  title = 'Pages This Week',
}) => {
  const maxVal = Math.max(...data, 1);
  const barWidth = (CHART_WIDTH - 48) / 7 - 8;
  const chartAreaHeight = CHART_HEIGHT - 30;

  return (
    <Animated.View entering={FadeInUp.delay(200).duration(500)} style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.chartWrapper}>
        <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
          {/* Grid lines */}
          {[0.25, 0.5, 0.75, 1].map((fraction, i) => {
            const y = chartAreaHeight * (1 - fraction) + 4;
            return (
              <Line
                key={`grid-${i}`}
                x1={24}
                y1={y}
                x2={CHART_WIDTH}
                y2={y}
                stroke={Colors.borderLight}
                strokeWidth={1}
                strokeDasharray="4,4"
              />
            );
          })}

          {/* Bars */}
          {data.map((value, index) => {
            const barHeight = maxVal > 0 
              ? (value / maxVal) * (chartAreaHeight - 8) 
              : 0;
            const x = 32 + index * ((CHART_WIDTH - 48) / 7);
            const y = chartAreaHeight - barHeight + 4;
            const today = new Date().getDay();
            const isToday = index === today;

            return (
              <React.Fragment key={`bar-${index}`}>
                {/* Bar background */}
                <Rect
                  x={x}
                  y={8}
                  width={barWidth}
                  height={chartAreaHeight - 4}
                  rx={barWidth / 2}
                  fill={Colors.surfaceElevated}
                />
                {/* Bar value */}
                {barHeight > 0 && (
                  <Rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    rx={barWidth / 2}
                    fill={isToday ? Colors.amber : Colors.amberDark}
                    opacity={isToday ? 1 : 0.6}
                  />
                )}
                {/* Day label */}
                <SvgText
                  x={x + barWidth / 2}
                  y={CHART_HEIGHT - 4}
                  fontSize={9}
                  fontWeight={isToday ? '700' : '400'}
                  fill={isToday ? Colors.amber : Colors.textTertiary}
                  textAnchor="middle">
                  {DAYS[index]}
                </SvgText>
              </React.Fragment>
            );
          })}
        </Svg>
      </View>
      <View style={styles.totalContainer}>
        <Text style={styles.totalLabel}>Total this week</Text>
        <Text style={styles.totalValue}>
          {data.reduce((a, b) => a + b, 0)} pages
        </Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xxl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  title: {
    ...Typography.subtitle,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  chartWrapper: {
    alignItems: 'center',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  totalLabel: {
    ...Typography.bodySmall,
    color: Colors.textTertiary,
  },
  totalValue: {
    ...Typography.subtitle,
    color: Colors.amber,
  },
});

export default WeeklyChart;
