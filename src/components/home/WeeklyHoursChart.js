// src/components/home/WeeklyHoursChart.js
import React from 'react';
import { Dimensions, View } from 'react-native';
import { Box, Text } from '@gluestack-ui/themed';
import Svg, { Rect, Line, Text as SvgText } from 'react-native-svg';
import { useThemeColors } from '../../stores/theme';
import { useTranslation } from 'react-i18next';

const { width: SCREEN_W } = Dimensions.get('window');
const ORDER = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const DEFAULT_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function WeeklyHoursChart({
    data = [1.1, 0.8, 2.7, 1.1, 0.6, 0.9, 0],   // hours
    labels = DEFAULT_LABELS,
    title,
    maxH = 4,
}) {
    const theme = useThemeColors();
    const { t } = useTranslation();

    // Accept arrays OR {sun, mon, …}
    let dataArr;
    if (Array.isArray(data)) dataArr = data.map(n => Number(n)).filter(n => Number.isFinite(n) && n >= 0);
    else if (data && typeof data === 'object') dataArr = ORDER.map(k => Number(data[k]) || 0);
    else dataArr = [];

    const labelsArr = Array.isArray(labels) && labels.length ? labels.map(String) : DEFAULT_LABELS;
    const N = Math.max(dataArr.length, labelsArr.length, 1);

    const w = SCREEN_W - 32;
    const h = 220;
    const pad = { top: 16, right: 24, bottom: 28, left: 28 };
    const Y_LABEL_GAP = 10;

    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    const maxVal = dataArr.reduce((m, n) => (n > m ? n : m), 0);
    const maxY = Math.max(Number.isFinite(maxH) ? maxH : 4, Math.ceil(maxVal || 0));

    const xStep = plotW / N;
    const barW = xStep * 0.5;
    const y = (val) => {
        const v = Math.max(0, Math.min(maxY, Number(val) || 0));
        return pad.top + (plotH - (v / maxY) * plotH);
    };

    return (
        <Box p="$6" rounded="$3xl" position="relative" overflow="hidden" style={{ backgroundColor: theme.backgroundMuted }}>
            {/* subtle bubbles to match your other card */}
            <Box position="absolute" top={-24} left={-24} width={48} height={48}
                style={{ backgroundColor: theme.primary, opacity: 0.08, borderRadius: 24 }} />
            <Box position="absolute" bottom={-18} right={-18} width={36} height={36}
                style={{ backgroundColor: theme.primary, opacity: 0.08, borderRadius: 18 }} />

            <Text size="lg" bold style={{ color: theme.text, marginBottom: 12 }}>
                {title ?? t('study_time_this_week')}
            </Text>

            <View style={{ height: h, position: 'relative' }}>
                <Svg width={w} height={h}>
                    {/* plot background */}
                    <Rect x={pad.left} y={pad.top} width={plotW} height={plotH} fill={theme.background} rx={10} />

                    {/* y-axis line */}
                    <Line x1={pad.left} x2={pad.left} y1={pad.top} y2={h - pad.bottom} stroke={theme.borderColor} strokeWidth={1} />

                    {/* Y grid + labels (0H..maxY) */}
                    {Array.from({ length: maxY + 1 }).map((_, i) => {
                        const yy = y(i);
                        return (
                            <React.Fragment key={`grid-${i}`}>
                                <Line
                                    x1={pad.left}
                                    x2={w - pad.right}
                                    y1={yy}
                                    y2={yy}
                                    stroke={theme.borderColor}
                                    strokeWidth={1}
                                />
                                <SvgText
                                    x={pad.left - Y_LABEL_GAP}      // a bit more space from the axis
                                    y={yy}
                                    fontSize="11"
                                    textAnchor="end"
                                    dominantBaseline="middle"       // vertically centered on the grid line
                                    fill={theme.text}
                                >
                                    {`${i}\u2009H`}                 {/* thin space between number and H */}
                                </SvgText>
                            </React.Fragment>
                        );
                    })}

                    {/* X labels */}
                    {Array.from({ length: N }).map((_, i) => {
                        const cx = pad.left + xStep * i + xStep * 0.5;
                        return (
                            <SvgText key={`lbl-${i}`} x={cx} y={h - 8} fontSize="12" textAnchor="middle" fill={theme.text}>
                                {labelsArr[i] ?? ''}
                            </SvgText>
                        );
                    })}

                    {/* Bars */}
                    {Array.from({ length: N }).map((_, i) => {
                        const v = dataArr[i] ?? 0;
                        const cx = pad.left + xStep * i + xStep * 0.5;
                        const top = y(v);
                        const barX = cx - barW / 2;
                        const barH = (h - pad.bottom) - top;
                        return (
                            <Rect key={`bar-${i}`} x={barX} y={top} width={barW} height={Math.max(0, barH)} rx={8} fill={theme.primary} opacity={0.9} />
                        );
                    })}
                </Svg>
            </View>
        </Box>
    );
}
