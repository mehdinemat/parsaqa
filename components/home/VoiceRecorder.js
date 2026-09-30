"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Box,
  Flex,
  IconButton,
  Spinner,
  Text,
  Tooltip,
} from "@chakra-ui/react";

import { IoClose, IoMic, IoSquare } from "react-icons/io5";

import { useWavesurfer } from "@wavesurfer/react";
import RecordPlugin from "wavesurfer.js/dist/plugins/record.esm.js";
import { FaCircle } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/router";
import { useBreakpointValue } from "@chakra-ui/react";

const TranscribingSpinner = ({ color = "#3646B3" }) => {
  const barCount = 4;

  const size = useBreakpointValue({
    base: 1,
    md: 1.5,
  });

  const barWidth = 4 * size;
  const minHeight = 6 * size;
  const maxHeight = 20 * size;
  const gap = 3 * size;
  const borderRadius = 2 * size;

  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="center"
      gap={`${gap}px`}
      height={`${maxHeight}px`}
      sx={{
        "@keyframes bars-bounce": {
          "0%, 100%": {
            height: `${minHeight}px`,
          },
          "50%": {
            height: `${maxHeight}px`,
          },
        },
      }}
    >
      {Array.from({ length: barCount }).map((_, index) => (
        <Box
          key={index}
          width={`${barWidth}px`}
          height={`${minHeight}px`}
          borderRadius={`${borderRadius}px`}
          bgColor={color}
          animation={`bars-bounce 0.8s ease-in-out ${index * 0.12}s infinite`}
        />
      ))}
    </Box>
  );
};

const VoiceRecorder = forwardRef(function VoiceRecorder(
  {
    disabled = false,
    isProcessing = false,
    onRecorded,
    onCancel,
    onRecordingChange,
    onProcessingStart,
    onError,
  },
  ref,
) {
  const rootRef = useRef(null);
  const containerRef = useRef(null);

  const { t } = useTranslation();
  const { locale } = useRouter();
  const isEn = locale === "en";

  const [isRecording, setIsRecording] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  const actionRef = useRef("stop");

  const callbacksRef = useRef({
    onRecorded,
    onCancel,
    onRecordingChange,
    onProcessingStart,
    onError,
  });

  useEffect(() => {
    callbacksRef.current = {
      onRecorded,
      onCancel,
      onRecordingChange,
      onProcessingStart,
      onError,
    };
  }, [onRecorded, onCancel, onRecordingChange, onProcessingStart, onError]);

  /*
   * Record plugin فقط یک بار ساخته شود
   */
  const recordPlugin = useMemo(
    () =>
      RecordPlugin.create({
        renderRecordedAudio: false,
        scrollingWaveform: true,
        scrollingWaveformWindow: 10,
      }),
    [],
  );

  const plugins = useMemo(() => [recordPlugin], [recordPlugin]);

  /*
   * نکته مهم:
   * container همیشه در DOM وجود دارد.
   */
  const wavesurferOptions = useMemo(
    () => ({
      container: containerRef,
      height: 56,
      width: "100%",

      waveColor: "#3646B3",

      cursorWidth: 0,
      interact: false,
      hideScrollbar: true,

      barWidth: 4,
      barGap: 3,
      barRadius: 3,
      barMinHeight: 2,
      barHeight: 8,

      plugins,
    }),
    [plugins],
  );

  const { wavesurfer } = useWavesurfer(wavesurferOptions);

  /*
   * وقتی WaveSurfer ساخته شد،
   * با تغییر اندازه composer، عرض waveform را
   * دوباره sync می‌کنیم.
   */
  useEffect(() => {
    if (!wavesurfer || !containerRef.current) {
      return;
    }

    let lastWidth = 0;

    const syncWidth = () => {
      const width = containerRef.current?.clientWidth || 1;

      // فقط وقتی تغییر واقعی و محسوس (بیشتر از 1px) رخ داده، sync کن
      if (Math.abs(width - lastWidth) < 1) {
        return;
      }

      lastWidth = width;

      wavesurfer.setOptions({
        width,
      });
    };

    syncWidth();

    if (typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(syncWidth);

    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
    };
  }, [wavesurfer]);

  /*
   * Record events
   */
  useEffect(() => {
    if (!wavesurfer) {
      return;
    }

    const handleRecordStart = () => {
      setIsStarting(false);
      setIsRecording(true);

      callbacksRef.current.onRecordingChange?.(true);
    };

    const handleRecordEnd = (blob) => {
      const action = actionRef.current;

      setIsRecording(false);

      callbacksRef.current.onRecordingChange?.(false);

      if (action === "cancel") {
        return;
      }

      if (!(blob instanceof Blob) || blob.size === 0) {
        callbacksRef.current.onError?.(new Error("Recorded audio is empty."));
        return;
      }

      console.log("Recorded blob:", blob.type, blob.size);

      callbacksRef.current.onRecorded?.(blob, action);
    };

    recordPlugin.on("record-start", handleRecordStart);

    recordPlugin.on("record-end", handleRecordEnd);

    return () => {
      recordPlugin.un("record-start", handleRecordStart);

      recordPlugin.un("record-end", handleRecordEnd);
    };
  }, [wavesurfer, recordPlugin]);

  /*
   * Start
   */
  const startRecording = useCallback(async () => {
    if (disabled || isProcessing) {
      return;
    }

    if (!wavesurfer) {
      console.error("WaveSurfer instance is not ready.");
      callbacksRef.current.onError?.(
        new Error("WaveSurfer instance is not ready."),
      );
      return;
    }

    try {
      actionRef.current = "stop";

      // 👇 اول layout رو expand می‌کنیم و صبر می‌کنیم مرورگر واقعاً رندرش کنه
      setIsStarting(true);
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );

      // حالا که عرض container نهایی و پایدار شده، ضبط واقعی رو شروع می‌کنیم
      await recordPlugin.startRecording({
        autoGainControl: false,
        echoCancellation: true,
        noiseSuppression: true,
      });
    } catch (error) {
      console.error("Microphone start error:", error);
      setIsStarting(false);
      setIsRecording(false);
      callbacksRef.current.onRecordingChange?.(false);
      callbacksRef.current.onError?.(error);
    }
  }, [disabled, isProcessing, wavesurfer, recordPlugin]);

  /*
   * Stop → ASR
   */
  const stopRecording = useCallback(() => {
    if (!recordPlugin.isRecording()) {
      return;
    }

    actionRef.current = "stop";

    callbacksRef.current.onProcessingStart?.();

    recordPlugin.stopRecording();
  }, [recordPlugin]);

  /*
   * Send → ASR → Send
   */
  const sendRecording = useCallback(() => {
    if (!recordPlugin.isRecording()) {
      return;
    }

    actionRef.current = "send";

    callbacksRef.current.onProcessingStart?.();

    recordPlugin.stopRecording();
  }, [recordPlugin]);

  /*
   * Cancel
   */
  const cancelRecording = useCallback(() => {
    actionRef.current = "cancel";

    try {
      if (recordPlugin.isRecording() || recordPlugin.isPaused()) {
        recordPlugin.stopRecording();
      }
    } catch (error) {
      console.error("Cancel recording error:", error);
    }
    setIsStarting(false);
    setIsRecording(false);

    callbacksRef.current.onRecordingChange?.(false);

    callbacksRef.current.onCancel?.();
  }, [recordPlugin]);

  useImperativeHandle(
    ref,
    () => ({
      start: startRecording,
      stop: stopRecording,
      send: sendRecording,
      cancel: cancelRecording,
    }),
    [startRecording, stopRecording, sendRecording, cancelRecording],
  );

  /*
   * Cleanup
   */
  useEffect(() => {
    return () => {
      try {
        if (recordPlugin.isRecording() || recordPlugin.isPaused()) {
          recordPlugin.stopRecording();
        }
      } catch (error) {
        console.error("Recorder cleanup error:", error);
      }
    };
  }, [recordPlugin]);

  const expanded = isStarting || isRecording || isProcessing;

  return (
    <Flex
      ref={rootRef}
      position="relative"
      align="center"
      w={expanded ? "100%" : "38px"}
      minW={expanded ? "0" : "38px"}
      h="56px"
      flexShrink={0}
      pr={{ base: isEn ? "0px" : "5px", md: "0" }}
    >
      {/* ================================================= */}
      {/* IDLE                                              */}
      {/* ================================================= */}

      {!isRecording && !isProcessing && (
        <Tooltip label={t("record_voice")} hasArrow>
          <IconButton
            aria-label={t("record_voice")}
            icon={<IoMic />}
            onClick={startRecording}
            isDisabled={disabled}
            variant="ghost"
            color="#3646B3"
            fontSize={{
              base: "28px",
              md: "33px",
            }}
            minW={{
              base: "34px",
              md: "38px",
            }}
            w={{
              base: "34px",
              md: "38px",
            }}
            h={{
              base: "34px",
              md: "38px",
            }}
            borderRadius="15px"
            _hover={{
              bg: "#3646B31A",
            }}
            _active={{
              bg: "#3646B31A",
            }}
          />
        </Tooltip>
      )}

      {/* ================================================= */}
      {/* PROCESSING: spinner + text (left)                 */}
      {/* ================================================= */}

      {/* ================================================= */}
      {/* PROCESSING: spinner inside circle + text          */}
      {/* ================================================= */}

      {!isRecording && isProcessing && (
        <Flex
          align="center"
          justify="center"
          position="relative"
          flex="1"
          minW={0}
          h="38px"
        >
          {/* پس‌زمینه‌ی پیل، همانند حالت ضبط */}
          <Box
            position="absolute"
            left={isEn ? "0px" : "auto"}
            right={isEn ? "auto" : "0px"}
            top="50%"
            transform="translateY(-50%)"
            bg="#EBEDF8"
            borderRadius="30px"
            h="40px"
            w={{ base: "90px", md: "102px" }}
            zIndex={0}
            pointerEvents="none"
          />
          <Box
            position="absolute"
            left={isEn ? "2px" : "auto"}
            right={isEn ? "auto" : "2px"}
            top="50%"
            transform="translateY(-50%)"
            display="flex"
            alignItems="center"
            justifyContent="center"
            bg="#3646B3"
            borderRadius="50%"
            minW={{ base: "46px", md: "56px" }}
            w={{ base: "46px", md: "56px" }}
            h={{ base: "46px", md: "56px" }}
            flexShrink={0}
            marginLeft={isEn ? "-10px" : "0px"}
            marginRight={isEn ? "0px" : "-10px"}
            zIndex={1}
          >
            <TranscribingSpinner color="#FFFFFF" />
          </Box>

          <Text
            fontSize={{ base: "10px", md: "14px" }}
            color="#3646B3"
            fontFamily="iransans"
            fontWeight="500"
            whiteSpace="nowrap"
            isTruncated
            maxW="calc(100% - 80px)"
            pl={isEn ? { base: "45px", md: "70px" } : "0px"}
            pr={isEn ? "0px" : { base: "55px", md: "70px" }}
            position="relative"
            zIndex={1}
          >
            {t("converting_voice_to_text")}
          </Text>
        </Flex>
      )}

      {/* ================================================= */}
      {/* RECORDING                                         */}
      {/* ================================================= */}

      {isRecording && (
        <>
          {/* پس‌زمینه‌ی پیل (بیضی) که از کنار دکمه کنسل شروع و از پشت دکمه توقف رد می‌شود */}
          <Box
            position="absolute"
            left={isEn ? "0px" : "auto"}
            right={isEn ? "auto" : "0px"}
            top="50%"
            transform="translateY(-50%)"
            bg="#EBEDF8"
            borderRadius="30px"
            h="40px"
            w={{ base: "90px", md: "102px" }}
            zIndex={0}
            pointerEvents="none"
          />

          <Flex
            align="center"
            gap={{ base: "18px", md: "20px" }}
            position="relative"
            zIndex={1}
          >
            {/* Cancel */}
            <Tooltip label={t("cancel_recording")} hasArrow>
              <IconButton
                aria-label={t("cancel_recording")}
                icon={<IoClose />}
                onClick={cancelRecording}
                variant="ghost"
                color="#FFFFFF"
                bg="#3646B3"
                fontSize={{ base: "23px", md: "26px" }}
                minW={{ base: "46px", md: "56px" }}
                w={{ base: "46px", md: "56px" }}
                h={{ base: "46px", md: "56px" }}
                borderRadius="50%"
                flexShrink={0}
                marginLeft={isEn ? "-8px" : "0px"}
                marginRight={isEn ? "0px" : "-8px"}
              />
            </Tooltip>

            {/* Stop */}
            <Tooltip label={t("stop_recording")} hasArrow>
              <IconButton
                aria-label={t("stop_recording")}
                icon={<FaCircle />}
                onClick={stopRecording}
                variant="ghost"
                color="#FF3B30"
                bg="#3646B333"
                fontSize={{
                  base: "15px",
                  md: "17px",
                }}
                minW={{
                  base: "25px",
                  md: "28px",
                }}
                w={{
                  base: "25px",
                  md: "28px",
                }}
                h={{
                  base: "25px",
                  md: "28px",
                }}
                borderRadius="50%"
                flexShrink={0}
                _hover={
                  {
                    // bg: "#3646B333",
                  }
                }
              />
            </Tooltip>
          </Flex>
        </>
      )}

      {/* ================================================= */}
      {/* WAVEFORM CONTAINER                                */}
      {/* همیشه در DOM می‌ماند                              */}
      {/* ================================================= */}

      <Box
        ref={containerRef}
        position="absolute"
        left={isEn ? { base: "90px", md: "102px" } : "0px"}
        right={isEn ? "0px" : { base: "90px", md: "102px" }}
        top="0px"
        h="56px"
        overflow="hidden"
        opacity={isRecording ? 1 : 0}
        pointerEvents="none"
      />
    </Flex>
  );
});

export default VoiceRecorder;
