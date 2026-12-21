package io.elephantchess.servicelayer.services

import io.elephantchess.config.AppConfig
import io.elephantchess.servicelayer.model.Pod
import io.elephantchess.servicelayer.utils.ops.launchAtFixedRate
import io.elephantchess.utils.di.KoinSingleton
import io.github.oshai.kotlinlogging.KLogger
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import java.lang.management.ManagementFactory
import java.time.OffsetDateTime
import java.time.format.DateTimeParseException
import kotlin.time.Duration.Companion.minutes
import kotlin.time.Duration.Companion.seconds
import kotlin.time.Instant

@KoinSingleton(eager = true)
class PodService(
    appConfig: AppConfig,
    refresherScope: CoroutineScope,
    private val logger: KLogger,
) {

    private val isDockerized = appConfig.isDockerized

    // StatefulSet identity, injected via the downward API (see k8s/statefulset.yaml in the deploy repo).
    // Each pod derives its shard index and the total shard count directly from these env vars, so no
    // Kubernetes API client or "kubernetes_pod" DB registry is needed.
    private val podNameEnv: String? = System.getenv("POD_NAME")?.takeIf { it.isNotBlank() }
    private val podCountEnv: Int? = System.getenv("POD_COUNT")?.toIntOrNull()

    private val jobs = mutableListOf<Job>()

    // Pod-template annotation "kubectl.kubernetes.io/restartedAt" (RFC 3339), set by `kubectl rollout restart`
    // and exposed via the downward API (see k8s/statefulset.yaml in the deploy repo). Unlike the JVM start
    // time, it does not change when a pod is merely restarted or rescheduled.
    private val deployedAt: Instant? = parseDeployedAt(System.getenv("DEPLOYED_AT"))

    init {
        if (isDockerized) {
            logger.info { "pod identity from StatefulSet env -> name=$podNameEnv, count=$podCountEnv" }
        }

        if (logger.isDebugEnabled()) {
            jobs += launchAtFixedRate(refresherScope, initialDelay = 20.seconds, period = 2.minutes) {
                logger.debug { "current pod -> ${findPod()}" }
            }
        }
    }

    fun getLastRedeployTime(): Instant {
        // fall back to the JVM start time if the annotation is not available (e.g. never rolled out yet)
        return deployedAt ?: Instant.fromEpochMilliseconds(ManagementFactory.getRuntimeMXBean().startTime)
    }

    private fun parseDeployedAt(value: String?): Instant? {
        if (value.isNullOrBlank()) {
            return null
        }
        return try {
            Instant.fromEpochMilliseconds(OffsetDateTime.parse(value).toInstant().toEpochMilli())
        } catch (e: DateTimeParseException) {
            logger.warn(e) { "invalid DEPLOYED_AT value: $value" }
            null
        }
    }

    fun findPod(): Pod? {
        if (!isDockerized) {
            return Pod(0, 1)
        }

        val index = podOrdinalFromEnv()
        val total = podCountEnv
        return if (index != null && total != null && index in 0 until total) {
            Pod(index, total)
        } else {
            logger.warn { "invalid StatefulSet pod identity -> name=$podNameEnv, count=$podCountEnv" }
            null
        }
    }

    // StatefulSet pod names are stable ordinals, e.g. "elephantchess-webapp-0" -> index 0
    private fun podOrdinalFromEnv(): Int? =
        podNameEnv?.substringAfterLast('-')?.toIntOrNull()

    fun cancel() {
        jobs.forEach { job -> job.cancel() }
    }
}
