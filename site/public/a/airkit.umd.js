(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports) :
  typeof define === 'function' && define.amd ? define(['exports'], factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory(global.Airkit = {}));
})(this, (function (exports) { 'use strict';

  var version = "1.14.0";
  var airkitPackage = {
  	version: version};

  const AirAuthMessageTypes = {
      AUTH_SETUP_COMPLETED: "air_auth_setup_completed",
      INITIALIZATION_REQUEST: "air_auth_initialization_request",
      INITIALIZATION_RESPONSE: "air_auth_initialization_response",
      LOGIN_REQUEST: "air_auth_login_request",
      LOGIN_RESPONSE: "air_auth_login_response",
      LOGIN_POPUP_CLOSED: "air_auth_login_popup_closed",
      LOGIN_SERVICE_STATUS_REQUEST: "air_auth_login_service_status_request",
      LOGIN_SERVICE_STATUS_RESPONSE: "air_auth_login_service_status_response",
      LOGIN_SERVICE_RESPONSE: "air_auth_login_service_response",
      UPDATE_SESSION_CONFIG_REQUEST: "air_auth_update_session_config_request",
      UPDATE_SESSION_CONFIG_RESPONSE: "air_auth_update_session_config_response",
      USER_INFO_REQUEST: "air_auth_user_info_request",
      USER_INFO_RESPONSE: "air_auth_user_info_response",
      PARTNER_USER_INFO_REQUEST: "air_auth_partner_user_info_request",
      PARTNER_USER_INFO_RESPONSE: "air_auth_partner_user_info_response",
      REFRESH_TOKEN_REQUEST: "air_auth_refresh_token_request",
      REFRESH_TOKEN_RESPONSE: "air_auth_refresh_token_response",
      WALLET_TOKEN_REQUEST: "air_auth_wallet_token_request",
      WALLET_TOKEN_RESPONSE: "air_auth_wallet_token_response",
      IFRAME_VISIBILITY_REQUEST: "air_auth_iframe_visibility_request",
      SETUP_WALLET_REQUEST: "air_auth_setup_wallet_request",
      SETUP_WALLET_RESPONSE: "air_auth_setup_wallet_response",
      SETUP_RECOVERY_REQUEST: "air_auth_setup_recovery_request",
      SETUP_RECOVERY_RESPONSE: "air_auth_setup_recovery_response",
      SETUP_CREDENTIAL_REQUEST: "air_auth_setup_credential_request",
      SETUP_CREDENTIAL_RESPONSE: "air_auth_setup_credential_response",
      SIGN_SIWE_MESSAGE_REQUEST: "air_auth_sign_siwe_message_request",
      SIGN_SIWE_MESSAGE_RESPONSE: "air_auth_sign_siwe_message_response",
      CROSS_PARTNER_TOKEN_REQUEST: "air_auth_cross_partner_token_request",
      CROSS_PARTNER_TOKEN_RESPONSE: "air_auth_cross_partner_token_response",
      PARTNER_ACCESS_TOKEN_REQUEST: "air_auth_partner_access_token_request",
      PARTNER_ACCESS_TOKEN_RESPONSE: "air_auth_partner_access_token_response",
      LOGOUT_REQUEST: "air_auth_logout_request",
      LOGOUT_RESPONSE: "air_auth_logout_response",
      START_RECOVERY_REQUEST: "air_start_recovery_request",
      START_RECOVERY_RESPONSE: "air_start_recovery_response",
      // Dashboard intent posted by recovery-frontend's RecoveryEntryView when
      // the user picks an action. Distinct from START_RECOVERY_REQUEST so that
      // when auth-frontend forwards the actual START_RECOVERY_REQUEST onto the
      // shared recovery channel, the local echo doesn't loop back into
      // auth-frontend's own recovery-channel subscription.
      START_RECOVERY_DASHBOARD_REQUEST: "air_start_recovery_dashboard_request",
      RECOVERY_REQUEST: "air_auth_recovery_request",
      RECOVERY_RESPONSE: "air_auth_recovery_response",
      // Mid-flow signing RPCs for the RECOVER_ACCOUNT flow. The recovery
      // private key never leaves recovery-frontend; auth-frontend asks for
      // a signature each time it needs one (after collecting the new email
      // for the canonical reset payload, and after the backend returns the
      // Privy authorization payload to wallet-PATCH).
      RECOVER_ACCOUNT_RESET_SIGNATURE_REQUEST: "air_auth_recover_account_reset_signature_request",
      RECOVER_ACCOUNT_RESET_SIGNATURE_RESPONSE: "air_auth_recover_account_reset_signature_response",
      RECOVER_ACCOUNT_AUTHORIZATION_SIGNATURE_REQUEST: "air_auth_recover_account_authorization_signature_request",
      RECOVER_ACCOUNT_AUTHORIZATION_SIGNATURE_RESPONSE: "air_auth_recover_account_authorization_signature_response",
      // auth-frontend asks recovery-frontend for the PIN proof that the
      // account-deletion verify step requires; the PIN key stays in recovery.
      DELETE_ACCOUNT_PIN_SIGNATURE_REQUEST: "air_auth_delete_account_pin_signature_request",
      DELETE_ACCOUNT_PIN_SIGNATURE_RESPONSE: "air_auth_delete_account_pin_signature_response",
      EXPIRED_LOGOUT_REQUEST: "air_auth_expired_logout_request",
  };

  const OID4VP_DC_SD_JWT_FORMAT = "dc+sd-jwt";
  const OID4VP_LDP_VC_FORMAT = "ldp_vc";
  const OID4VP_RESPONSE_MODE = "fragment";
  const OID4VP_RESPONSE_MODES = [
      "fragment",
      "query",
      "form_post",
      "direct_post",
      "direct_post.jwt",
      "dc_api",
      "dc_api.jwt",
  ];
  const OID4VP_REQUEST_URI_METHODS = ["get", "post"];
  /** Posted as `wallet_metadata` when `request_uri_method` is `post` (OID4VP §5.10). */
  const AIR_OID4VP_WALLET_METADATA = {
      vp_formats_supported: {
          [OID4VP_DC_SD_JWT_FORMAT]: {
              "sd-jwt_alg_values": ["ES256"],
              "kb-jwt_alg_values": ["ES256"],
          },
          [OID4VP_LDP_VC_FORMAT]: {
              proof_type_values: ["DataIntegrityProof"],
              cryptosuite_values: ["ecdsa-jcs-2019"],
          },
      },
  };
  const oid4vpClientErrorResult = (message) => ({
      ok: false,
      name: "INVALID_REQUEST",
      message,
  });

  const AirCredentialMessageTypes = {
      SERVICE_STARTED: "air_credential_service_started",
      INITIALIZATION_REQUEST: "air_credential_initialization_request",
      INITIALIZATION_RESPONSE: "air_credential_initialization_response",
      CREDENTIAL_IFRAME_VISIBILITY_REQUEST: "air_credential_iframe_visibility_request",
      UPDATE_SESSION_CONFIG_REQUEST: "air_credential_update_session_config_request",
      UPDATE_SESSION_CONFIG_RESPONSE: "air_credential_update_session_config_response",
      LOGOUT_REQUEST: "air_credential_logout_request",
      LOGOUT_RESPONSE: "air_credential_logout_response",
      // New credential operation message types
      ISSUE_CREDENTIAL_REQUEST: "air_credential_issue_request",
      VERIFY_CREDENTIAL_REQUEST: "air_credential_verify_request",
      OID4VP_REQUEST: "air_credential_oid4vp_request",
      // Event messages for communication with parent
      ISSUE_CREDENTIAL_RESPONSE: "air_credential_issue_response",
      VERIFY_CREDENTIAL_RESPONSE: "air_credential_verify_response",
      OID4VP_RESPONSE: "air_credential_oid4vp_response"};

  const isNonEmptyString = (value) => typeof value === "string" && value.length > 0;
  const isRecord = (value) => typeof value === "object" && value !== null;
  const encodeBase64Url = (bytes) => {
      let binary = "";
      for (const byte of bytes)
          binary += String.fromCharCode(byte);
      return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  };
  const decodeBase64UrlJson = (value) => {
      const padded = value.replace(/-/g, "+").replace(/_/g, "/");
      const pad = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4));
      const bytes = Uint8Array.from(atob(padded + pad), (char) => char.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes));
  };
  const decodeCompactJwt = (jwt) => {
      const parts = jwt.split(".");
      const headerPart = parts[0];
      const payloadPart = parts[1];
      const signaturePart = parts[2];
      if (parts.length !== 3 || !headerPart || !payloadPart || signaturePart === undefined) {
          return undefined;
      }
      try {
          const header = decodeBase64UrlJson(headerPart);
          const payload = decodeBase64UrlJson(payloadPart);
          if (!isRecord(header) || !isRecord(payload))
              return undefined;
          return {
              raw: jwt,
              header,
              payload,
              signed: header.alg !== "none" && signaturePart.length > 0,
          };
      }
      catch {
          return undefined;
      }
  };

  const responseModeError = () => oid4vpClientErrorResult("OID4VP response_mode must be fragment, query, form_post, direct_post, direct_post.jwt, dc_api, or dc_api.jwt");
  const isOid4vpResponseMode = (value) => typeof value === "string" && OID4VP_RESPONSE_MODES.some((mode) => mode === value);
  const parseHttpsResponseUri = (value) => {
      if (!isNonEmptyString(value))
          return undefined;
      try {
          const url = new URL(value);
          return url.protocol === "https:" ? url : undefined;
      }
      catch {
          return undefined;
      }
  };
  const parseOid4vpResponseMode = (request) => {
      if (!isRecord(request)) {
          return oid4vpClientErrorResult("OID4VP authorization request is required");
      }
      const responseMode = request.response_mode ?? OID4VP_RESPONSE_MODE;
      if (!isOid4vpResponseMode(responseMode)) {
          return responseModeError();
      }
      if (responseMode !== "direct_post") {
          return { ok: true, value: { responseMode } };
      }
      if (request.redirect_uri !== undefined) {
          return oid4vpClientErrorResult("OID4VP redirect_uri must not be present when response_mode is direct_post");
      }
      const clientId = request.client_id;
      const redirectUriClientId = typeof clientId === "string" && clientId.startsWith("redirect_uri:")
          ? clientId.slice("redirect_uri:".length)
          : undefined;
      const responseUri = request.response_uri ?? redirectUriClientId;
      const parsedResponseUri = parseHttpsResponseUri(responseUri);
      if (!parsedResponseUri) {
          return oid4vpClientErrorResult("OID4VP direct_post requires response_uri to be a non-empty HTTPS URL");
      }
      if (redirectUriClientId !== undefined && responseUri !== redirectUriClientId) {
          return oid4vpClientErrorResult("OID4VP response_uri must match the redirect_uri Client Identifier");
      }
      if (typeof clientId === "string" &&
          clientId.startsWith("x509_san_dns:") &&
          parsedResponseUri.hostname !== clientId.slice("x509_san_dns:".length).toLowerCase()) {
          return oid4vpClientErrorResult("OID4VP response_uri hostname must match the x509_san_dns Client Identifier");
      }
      return {
          ok: true,
          value: {
              responseMode,
              directPost: { responseUri: parsedResponseUri.href },
          },
      };
  };

  const fail = (message) => oid4vpClientErrorResult(message);
  const JAR_ACCEPT = "application/oauth-authz-req+jwt";
  const isRequestUriMethod = (value) => typeof value === "string" && OID4VP_REQUEST_URI_METHODS.includes(value);
  const parseDcqlQueryParam = (value) => {
      if (typeof value !== "string")
          return value;
      try {
          return JSON.parse(value);
      }
      catch {
          return value;
      }
  };
  const withRequestObject = (params, jwt) => {
      if (!isNonEmptyString(jwt) || !decodeCompactJwt(jwt)) {
          return fail("OID4VP request must be a compact JWT");
      }
      const value = { ...params, request: jwt };
      delete value.request_uri;
      delete value.request_uri_method;
      return { ok: true, value };
  };
  const searchParamsToRecord = (params) => {
      const record = {};
      for (const [key, value] of params.entries()) {
          record[key] = value;
      }
      return record;
  };
  const parseAuthorizationUri = (value) => {
      if (!value.startsWith("openid4vp://")) {
          return fail("OID4VP request URI must start with openid4vp://");
      }
      try {
          return { params: searchParamsToRecord(new URL(value).searchParams) };
      }
      catch {
          return fail("OID4VP request URI is invalid");
      }
  };
  const walletNonce = () => encodeBase64Url(crypto.getRandomValues(new Uint8Array(16)));
  const fetchRequestObject = async (params) => {
      const requestUriValue = params.request_uri;
      if (!isNonEmptyString(requestUriValue)) {
          return fail("OID4VP request_uri must be a non-empty HTTPS URL");
      }
      let requestUri;
      try {
          requestUri = new URL(requestUriValue);
      }
      catch {
          return fail("OID4VP request_uri must be a non-empty HTTPS URL");
      }
      if (requestUri.protocol !== "https:") {
          return fail("OID4VP request_uri must be a non-empty HTTPS URL");
      }
      const methodValue = params.request_uri_method;
      if (methodValue !== undefined && !isRequestUriMethod(methodValue)) {
          return fail("OID4VP request_uri_method must be get or post");
      }
      const method = methodValue ?? "get";
      const expectedWalletNonce = method === "post" ? walletNonce() : undefined;
      const httpMethod = method === "post" ? "POST" : "GET";
      try {
          const response = await fetch(requestUri, {
              method: httpMethod,
              credentials: "omit",
              headers: {
                  Accept: JAR_ACCEPT,
                  ...(method === "post" ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
              },
              ...(expectedWalletNonce !== undefined
                  ? {
                      body: new URLSearchParams({
                          wallet_metadata: JSON.stringify(AIR_OID4VP_WALLET_METADATA),
                          wallet_nonce: expectedWalletNonce,
                      }),
                  }
                  : {}),
          });
          if (!response.ok) {
              return fail("OID4VP request_uri could not be fetched");
          }
          const resolved = withRequestObject(params, (await response.text()).trim());
          if (!resolved.ok || expectedWalletNonce === undefined)
              return resolved;
          const decoded = decodeCompactJwt(String(resolved.value.request));
          if (decoded?.payload.wallet_nonce !== expectedWalletNonce) {
              return fail("OID4VP request object wallet_nonce does not match");
          }
          return resolved;
      }
      catch {
          return fail("OID4VP request_uri could not be fetched");
      }
  };
  const resolveParams = async (params) => {
      if (params.request !== undefined && params.request_uri !== undefined) {
          return fail("OID4VP request and request_uri must not be used together");
      }
      if (params.request_uri_method !== undefined && params.request_uri === undefined) {
          return fail("OID4VP request_uri_method must not be present without request_uri");
      }
      if (params.request_uri !== undefined)
          return fetchRequestObject(params);
      if (params.request !== undefined)
          return withRequestObject(params, params.request);
      return {
          ok: true,
          value: {
              ...params,
              ...(params.dcql_query !== undefined
                  ? { dcql_query: parseDcqlQueryParam(params.dcql_query) }
                  : {}),
          },
      };
  };
  const getEffectiveOid4vpRequest = (request) => {
      if (typeof request.request !== "string")
          return request;
      return decodeCompactJwt(request.request)?.payload ?? request;
  };
  const resolveOid4vpRequest = async (input) => {
      if (typeof input === "string") {
          const parsed = parseAuthorizationUri(input);
          if ("params" in parsed)
              return resolveParams(parsed.params);
          return parsed;
      }
      if (!isRecord(input)) {
          return fail("OID4VP authorization request is required");
      }
      return resolveParams(input);
  };

  const AirRecoveryMessageTypes = {
      SERVICE_STARTED: "air_recovery_service_started",
      INITIALIZATION_REQUEST: "air_recovery_initialization_request",
      INITIALIZATION_RESPONSE: "air_recovery_initialization_response",
      RECOVERY_INITIALIZED: "air_recovery_initialized",
      RECOVERY_IFRAME_VISIBILITY_REQUEST: "air_recovery_iframe_visibility_request",
      UPDATE_SESSION_CONFIG_REQUEST: "air_recovery_update_session_config_request",
      UPDATE_SESSION_CONFIG_RESPONSE: "air_recovery_update_session_config_response",
      GET_AGENT_KEYS_REQUEST: "air_recovery_get_agent_keys_request",
      GET_AGENT_KEYS_RESPONSE: "air_recovery_get_agent_keys_response",
      REGISTER_AGENT_KEY_REQUEST: "air_recovery_register_agent_key_request",
      REGISTER_AGENT_KEY_RESPONSE: "air_recovery_register_agent_key_response",
      REMOVE_AGENT_KEY_REQUEST: "air_recovery_remove_agent_key_request",
      REMOVE_AGENT_KEY_RESPONSE: "air_recovery_remove_agent_key_response",
      LOGOUT_REQUEST: "air_recovery_logout_request",
      LOGOUT_RESPONSE: "air_recovery_logout_response",
  };

  const AirWalletMessageTypes = {
      SERVICE_STARTED: "air_service_started",
      INITIALIZATION_REQUEST: "air_initialization_request",
      INITIALIZATION_RESPONSE: "air_initialization_response",
      WALLET_INITIALIZED: "air_wallet_initialized",
      UPDATE_SESSION_CONFIG_REQUEST: "air_wallet_update_session_config_request",
      UPDATE_SESSION_CONFIG_RESPONSE: "air_wallet_update_session_config_response",
      WALLET_LOGIN_REQUEST: "air_wallet_login_request",
      WALLET_LOGIN_RESPONSE: "air_wallet_login_response",
      SETUP_OR_UPDATE_MFA_REQUEST: "air_setup_mfa_request",
      SETUP_OR_UPDATE_MFA_RESPONSE: "air_setup_mfa_response",
      CLAIM_ID_REQUEST: "air_claim_id_request",
      CLAIM_ID_RESPONSE: "air_claim_id_response",
      SHOW_SWAP_UI_REQUEST: "air_show_swap_ui_request",
      SHOW_SWAP_UI_RESPONSE: "air_show_swap_ui_response",
      SHOW_ON_RAMP_UI_REQUEST: "air_show_on_ramp_ui_request",
      SHOW_ON_RAMP_UI_RESPONSE: "air_show_on_ramp_ui_response",
      SHOW_TRANSFER_UI_REQUEST: "air_show_transfer_ui_request",
      SHOW_TRANSFER_UI_RESPONSE: "air_show_transfer_ui_response",
      SHOW_RECEIVE_UI_REQUEST: "air_show_receive_ui_request",
      SHOW_RECEIVE_UI_RESPONSE: "air_show_receive_ui_response",
      DEPLOY_SMART_ACCOUNT_REQUEST: "air_deploy_smart_account_request",
      DEPLOY_SMART_ACCOUNT_RESPONSE: "air_deploy_smart_account_response",
      WALLET_IFRAME_VISIBILITY_REQUEST: "air_wallet_iframe_visibility_request",
      IS_SMART_ACCOUNT_DEPLOYED_REQUEST: "air_is_smart_account_deployed_request",
      IS_SMART_ACCOUNT_DEPLOYED_RESPONSE: "air_is_smart_account_deployed_response",
      LOGOUT_REQUEST: "air_logout_request",
      LOGOUT_RESPONSE: "air_logout_response"};
  // Accepts both the bare-string (iframe-init / legacy) and the popup object form.
  const isAirServiceStartedMessage = (data) => data === AirWalletMessageTypes.SERVICE_STARTED ||
      (typeof data === "object" &&
          data !== null &&
          "type" in data &&
          data.type === AirWalletMessageTypes.SERVICE_STARTED);

  const AirWindowMessageTypes = {
      OPEN_WINDOW_REQUEST: "air_open_window_request",
      OPEN_WINDOW_RESPONSE: "air_open_window_response",
      OPEN_WINDOW_RETRY_REQUEST: "air_open_window_retry_request",
      OPEN_WINDOW_RETRY_RESPONSE: "air_open_window_retry_response",
      WINDOW_CLOSED: "air_window_closed",
  };

  function getDefaultExportFromCjs (x) {
  	return x && x.__esModule && Object.prototype.hasOwnProperty.call(x, 'default') ? x['default'] : x;
  }

  var loglevel$1 = {exports: {}};

  /*
  * loglevel - https://github.com/pimterry/loglevel
  *
  * Copyright (c) 2013 Tim Perry
  * Licensed under the MIT license.
  */
  var loglevel = loglevel$1.exports;

  var hasRequiredLoglevel;

  function requireLoglevel () {
  	if (hasRequiredLoglevel) return loglevel$1.exports;
  	hasRequiredLoglevel = 1;
  	(function (module) {
  		(function (root, definition) {
  		    if (module.exports) {
  		        module.exports = definition();
  		    } else {
  		        root.log = definition();
  		    }
  		}(loglevel, function () {

  		    // Slightly dubious tricks to cut down minimized file size
  		    var noop = function() {};
  		    var undefinedType = "undefined";
  		    var isIE = (typeof window !== undefinedType) && (typeof window.navigator !== undefinedType) && (
  		        /Trident\/|MSIE /.test(window.navigator.userAgent)
  		    );

  		    var logMethods = [
  		        "trace",
  		        "debug",
  		        "info",
  		        "warn",
  		        "error"
  		    ];

  		    var _loggersByName = {};
  		    var defaultLogger = null;

  		    // Cross-browser bind equivalent that works at least back to IE6
  		    function bindMethod(obj, methodName) {
  		        var method = obj[methodName];
  		        if (typeof method.bind === 'function') {
  		            return method.bind(obj);
  		        } else {
  		            try {
  		                return Function.prototype.bind.call(method, obj);
  		            } catch (e) {
  		                // Missing bind shim or IE8 + Modernizr, fallback to wrapping
  		                return function() {
  		                    return Function.prototype.apply.apply(method, [obj, arguments]);
  		                };
  		            }
  		        }
  		    }

  		    // Trace() doesn't print the message in IE, so for that case we need to wrap it
  		    function traceForIE() {
  		        if (console.log) {
  		            if (console.log.apply) {
  		                console.log.apply(console, arguments);
  		            } else {
  		                // In old IE, native console methods themselves don't have apply().
  		                Function.prototype.apply.apply(console.log, [console, arguments]);
  		            }
  		        }
  		        if (console.trace) console.trace();
  		    }

  		    // Build the best logging method possible for this env
  		    // Wherever possible we want to bind, not wrap, to preserve stack traces
  		    function realMethod(methodName) {
  		        if (methodName === 'debug') {
  		            methodName = 'log';
  		        }

  		        if (typeof console === undefinedType) {
  		            return false; // No method possible, for now - fixed later by enableLoggingWhenConsoleArrives
  		        } else if (methodName === 'trace' && isIE) {
  		            return traceForIE;
  		        } else if (console[methodName] !== undefined) {
  		            return bindMethod(console, methodName);
  		        } else if (console.log !== undefined) {
  		            return bindMethod(console, 'log');
  		        } else {
  		            return noop;
  		        }
  		    }

  		    // These private functions always need `this` to be set properly

  		    function replaceLoggingMethods() {
  		        /*jshint validthis:true */
  		        var level = this.getLevel();

  		        // Replace the actual methods.
  		        for (var i = 0; i < logMethods.length; i++) {
  		            var methodName = logMethods[i];
  		            this[methodName] = (i < level) ?
  		                noop :
  		                this.methodFactory(methodName, level, this.name);
  		        }

  		        // Define log.log as an alias for log.debug
  		        this.log = this.debug;

  		        // Return any important warnings.
  		        if (typeof console === undefinedType && level < this.levels.SILENT) {
  		            return "No console available for logging";
  		        }
  		    }

  		    // In old IE versions, the console isn't present until you first open it.
  		    // We build realMethod() replacements here that regenerate logging methods
  		    function enableLoggingWhenConsoleArrives(methodName) {
  		        return function () {
  		            if (typeof console !== undefinedType) {
  		                replaceLoggingMethods.call(this);
  		                this[methodName].apply(this, arguments);
  		            }
  		        };
  		    }

  		    // By default, we use closely bound real methods wherever possible, and
  		    // otherwise we wait for a console to appear, and then try again.
  		    function defaultMethodFactory(methodName, _level, _loggerName) {
  		        /*jshint validthis:true */
  		        return realMethod(methodName) ||
  		               enableLoggingWhenConsoleArrives.apply(this, arguments);
  		    }

  		    function Logger(name, factory) {
  		      // Private instance variables.
  		      var self = this;
  		      /**
  		       * The level inherited from a parent logger (or a global default). We
  		       * cache this here rather than delegating to the parent so that it stays
  		       * in sync with the actual logging methods that we have installed (the
  		       * parent could change levels but we might not have rebuilt the loggers
  		       * in this child yet).
  		       * @type {number}
  		       */
  		      var inheritedLevel;
  		      /**
  		       * The default level for this logger, if any. If set, this overrides
  		       * `inheritedLevel`.
  		       * @type {number|null}
  		       */
  		      var defaultLevel;
  		      /**
  		       * A user-specific level for this logger. If set, this overrides
  		       * `defaultLevel`.
  		       * @type {number|null}
  		       */
  		      var userLevel;

  		      var storageKey = "loglevel";
  		      if (typeof name === "string") {
  		        storageKey += ":" + name;
  		      } else if (typeof name === "symbol") {
  		        storageKey = undefined;
  		      }

  		      function persistLevelIfPossible(levelNum) {
  		          var levelName = (logMethods[levelNum] || 'silent').toUpperCase();

  		          if (typeof window === undefinedType || !storageKey) return;

  		          // Use localStorage if available
  		          try {
  		              window.localStorage[storageKey] = levelName;
  		              return;
  		          } catch (ignore) {}

  		          // Use session cookie as fallback
  		          try {
  		              window.document.cookie =
  		                encodeURIComponent(storageKey) + "=" + levelName + ";";
  		          } catch (ignore) {}
  		      }

  		      function getPersistedLevel() {
  		          var storedLevel;

  		          if (typeof window === undefinedType || !storageKey) return;

  		          try {
  		              storedLevel = window.localStorage[storageKey];
  		          } catch (ignore) {}

  		          // Fallback to cookies if local storage gives us nothing
  		          if (typeof storedLevel === undefinedType) {
  		              try {
  		                  var cookie = window.document.cookie;
  		                  var cookieName = encodeURIComponent(storageKey);
  		                  var location = cookie.indexOf(cookieName + "=");
  		                  if (location !== -1) {
  		                      storedLevel = /^([^;]+)/.exec(
  		                          cookie.slice(location + cookieName.length + 1)
  		                      )[1];
  		                  }
  		              } catch (ignore) {}
  		          }

  		          // If the stored level is not valid, treat it as if nothing was stored.
  		          if (self.levels[storedLevel] === undefined) {
  		              storedLevel = undefined;
  		          }

  		          return storedLevel;
  		      }

  		      function clearPersistedLevel() {
  		          if (typeof window === undefinedType || !storageKey) return;

  		          // Use localStorage if available
  		          try {
  		              window.localStorage.removeItem(storageKey);
  		          } catch (ignore) {}

  		          // Use session cookie as fallback
  		          try {
  		              window.document.cookie =
  		                encodeURIComponent(storageKey) + "=; expires=Thu, 01 Jan 1970 00:00:00 UTC";
  		          } catch (ignore) {}
  		      }

  		      function normalizeLevel(input) {
  		          var level = input;
  		          if (typeof level === "string" && self.levels[level.toUpperCase()] !== undefined) {
  		              level = self.levels[level.toUpperCase()];
  		          }
  		          if (typeof level === "number" && level >= 0 && level <= self.levels.SILENT) {
  		              return level;
  		          } else {
  		              throw new TypeError("log.setLevel() called with invalid level: " + input);
  		          }
  		      }

  		      /*
  		       *
  		       * Public logger API - see https://github.com/pimterry/loglevel for details
  		       *
  		       */

  		      self.name = name;

  		      self.levels = { "TRACE": 0, "DEBUG": 1, "INFO": 2, "WARN": 3,
  		          "ERROR": 4, "SILENT": 5};

  		      self.methodFactory = factory || defaultMethodFactory;

  		      self.getLevel = function () {
  		          if (userLevel != null) {
  		            return userLevel;
  		          } else if (defaultLevel != null) {
  		            return defaultLevel;
  		          } else {
  		            return inheritedLevel;
  		          }
  		      };

  		      self.setLevel = function (level, persist) {
  		          userLevel = normalizeLevel(level);
  		          if (persist !== false) {  // defaults to true
  		              persistLevelIfPossible(userLevel);
  		          }

  		          // NOTE: in v2, this should call rebuild(), which updates children.
  		          return replaceLoggingMethods.call(self);
  		      };

  		      self.setDefaultLevel = function (level) {
  		          defaultLevel = normalizeLevel(level);
  		          if (!getPersistedLevel()) {
  		              self.setLevel(level, false);
  		          }
  		      };

  		      self.resetLevel = function () {
  		          userLevel = null;
  		          clearPersistedLevel();
  		          replaceLoggingMethods.call(self);
  		      };

  		      self.enableAll = function(persist) {
  		          self.setLevel(self.levels.TRACE, persist);
  		      };

  		      self.disableAll = function(persist) {
  		          self.setLevel(self.levels.SILENT, persist);
  		      };

  		      self.rebuild = function () {
  		          if (defaultLogger !== self) {
  		              inheritedLevel = normalizeLevel(defaultLogger.getLevel());
  		          }
  		          replaceLoggingMethods.call(self);

  		          if (defaultLogger === self) {
  		              for (var childName in _loggersByName) {
  		                _loggersByName[childName].rebuild();
  		              }
  		          }
  		      };

  		      // Initialize all the internal levels.
  		      inheritedLevel = normalizeLevel(
  		          defaultLogger ? defaultLogger.getLevel() : "WARN"
  		      );
  		      var initialLevel = getPersistedLevel();
  		      if (initialLevel != null) {
  		          userLevel = normalizeLevel(initialLevel);
  		      }
  		      replaceLoggingMethods.call(self);
  		    }

  		    /*
  		     *
  		     * Top-level API
  		     *
  		     */

  		    defaultLogger = new Logger();

  		    defaultLogger.getLogger = function getLogger(name) {
  		        if ((typeof name !== "symbol" && typeof name !== "string") || name === "") {
  		            throw new TypeError("You must supply a name when creating a logger.");
  		        }

  		        var logger = _loggersByName[name];
  		        if (!logger) {
  		            logger = _loggersByName[name] = new Logger(
  		                name,
  		                defaultLogger.methodFactory
  		            );
  		        }
  		        return logger;
  		    };

  		    // Grab the current global log variable in case of overwrite
  		    var _log = (typeof window !== undefinedType) ? window.log : undefined;
  		    defaultLogger.noConflict = function() {
  		        if (typeof window !== undefinedType &&
  		               window.log === defaultLogger) {
  		            window.log = _log;
  		        }

  		        return defaultLogger;
  		    };

  		    defaultLogger.getLoggers = function getLoggers() {
  		        return _loggersByName;
  		    };

  		    // ES6 default export, for compatibility
  		    defaultLogger['default'] = defaultLogger;

  		    return defaultLogger;
  		})); 
  	} (loglevel$1));
  	return loglevel$1.exports;
  }

  var loglevelExports = requireLoglevel();
  var log = /*@__PURE__*/getDefaultExportFromCjs(loglevelExports);

  function ensureError(value) {
      if (value instanceof Error)
          return value;
      let stringified = "[Unable to stringify the thrown value]";
      try {
          stringified = JSON.stringify(value);
      }
      catch {
          // ignoring failed stringify
      }
      return new Error(`This value was not thrown as type Error: ${stringified}`);
  }
  /**
   * The only sanctioned `new Error` outside this file. Use it for conditions that
   * can fail solely through a programming mistake; a failure serialises to
   * `internal/unknown`. Anything reachable by user input, a network call, or a
   * third-party SDK gets a named `AirError` with a `cause` instead.
   */
  function invariant(condition, message) {
      if (!condition)
          throw new Error(message);
  }

  const getLevelName = (levelNum) => {
      const levelNames = Object.keys(log.levels);
      if (levelNum >= 0 && levelNum < levelNames.length) {
          return levelNames[levelNum];
      }
      return "UNKNOWN";
  };
  const configureLogLevel = (environment, enableLogging) => {
      let level = log.levels.ERROR;
      if (environment === "development") {
          level = enableLogging ? log.levels.TRACE : log.levels.INFO;
      }
      else if (environment === "staging") {
          level = enableLogging ? log.levels.DEBUG : log.levels.INFO;
      }
      else if (environment === "uat" || environment === "sandbox") {
          level = enableLogging ? log.levels.INFO : log.levels.WARN;
      }
      else if (environment === "production") {
          // Be cautious with enabling more than WARN in prod
          level = enableLogging ? log.levels.WARN : log.levels.ERROR;
      }
      log.setLevel(level);
      log.info(`[${window?.location?.href}] LogLevel: ${getLevelName(log.getLevel())}`);
  };

  const AIRKIT_ERRORS = {
      // sdk
      "sdk/not-initialized": { category: "config", rpc: 4100, legacy: "NOT_INITIALIZED" },
      "sdk/already-initializing": { category: "config", rpc: -32603, legacy: "ALREADY_INITIALIZING" },
      "sdk/not-logged-in": { category: "session", rpc: 4100, legacy: "NOT_LOGGED_IN" },
      "config/invalid": { category: "config", rpc: -32602, legacy: "CONFIG_ERROR" },
      // auth
      "auth/user-cancelled": { category: "user", rpc: 4001, legacy: "USER_CANCELLED" },
      "auth/partner-token-expired": {
          category: "session",
          rpc: 4100,
          legacy: "PARTNER_TOKEN_EXPIRED",
      },
      "auth/unauthorized": { category: "session", rpc: 4100, legacy: "UNAUTHORIZED" },
      "auth/account-deletion-pending": {
          category: "user",
          rpc: 4100,
          legacy: "ACCOUNT_DELETION_PENDING",
      },
      // wallet
      "wallet/user-rejected": { category: "user", rpc: 4001, legacy: "USER_REJECTED" },
      "wallet/insufficient-funds": { category: "user", rpc: -32003, legacy: "CLIENT_ERROR" },
      "wallet/unsupported-chain": { category: "config", rpc: 4902, legacy: "CLIENT_ERROR" },
      "wallet/method-not-supported": { category: "config", rpc: 4200, legacy: "CLIENT_ERROR" },
      "wallet/invalid-params": { category: "config", rpc: -32602, legacy: "CLIENT_ERROR" },
      "wallet/transaction-rejected": { category: "internal", rpc: -32003, legacy: "CLIENT_ERROR" },
      "wallet/smart-account-not-deployed": {
          category: "user",
          rpc: -32003,
          legacy: "SMART_ACCOUNT_NOT_DEPLOYED",
      },
      "wallet/permission-not-enabled": {
          category: "config",
          rpc: 4100,
          legacy: "PERMISSION_NOT_ENABLED",
      },
      "wallet/mfa-required": { category: "user", rpc: 4100, legacy: "CLIENT_ERROR" },
      "wallet/unauthorized": { category: "config", rpc: 4100, legacy: "UNAUTHORIZED" },
      "wallet/swap-to-onramp": { category: "user", rpc: 4001, legacy: "SWAP_TO_ONRAMP" },
      "wallet/pin-recovery-started": { category: "user", rpc: 4001, legacy: "START_PIN_RECOVERY" },
      "wallet/quote-unavailable": { category: "user", rpc: -32003, legacy: "CLIENT_ERROR" },
      // credential
      "credential/issuer-not-ready": { category: "network", rpc: -32603, legacy: "CLIENT_ERROR" },
      "credential/revoked": { category: "user", rpc: -32603, legacy: "CLIENT_ERROR" },
      "credential/paused": { category: "user", rpc: -32603, legacy: "CLIENT_ERROR" },
      "credential/identity-not-derivable": { category: "user", rpc: -32603, legacy: "CLIENT_ERROR" },
      "credential/invalid-request": { category: "config", rpc: -32602, legacy: "CLIENT_ERROR" },
      "credential/not-eligible": { category: "user", rpc: -32603, legacy: "CLIENT_ERROR" },
      "credential/program-not-found": { category: "user", rpc: -32602, legacy: "CLIENT_ERROR" },
      "credential/session-expired": {
          category: "session",
          rpc: 4100,
          legacy: "PARTNER_TOKEN_EXPIRED",
      },
      "credential/issue-failed": { category: "internal", rpc: -32603, legacy: "CLIENT_ERROR" },
      "credential/verify-failed": { category: "internal", rpc: -32603, legacy: "CLIENT_ERROR" },
      "credential/verification-failed": { category: "user", rpc: -32603, legacy: "CLIENT_ERROR" },
      // recovery
      "recovery/not-configured": {
          category: "config",
          rpc: 4100,
          legacy: "RECOVERY_NOT_CONFIGURED",
      },
      "recovery/lock-exceeded": { category: "user", rpc: 4100, legacy: "RECOVERY_LOCK_EXCEEDED" },
      // user-input outcomes the Air UI already handles
      "user/input-rejected": { category: "user", rpc: -32602, legacy: "CLIENT_ERROR" },
      /** The device or browser lacks a capability the flow needs (passkeys, an injected wallet). */
      "user/unsupported-environment": { category: "user", rpc: 4200, legacy: "CLIENT_ERROR" },
      // window / network / fallback
      "window/blocked": { category: "user", rpc: -32603, legacy: "WINDOW_BLOCKED" },
      "window/closed": { category: "user", rpc: 4001, legacy: "WINDOW_CLOSED" },
      "network/channel-closed": { category: "network", rpc: 4900, legacy: "CHANNEL_CLOSED" },
      "network/timeout": { category: "network", rpc: -32603, legacy: "UNKNOWN_ERROR" },
      "network/unavailable": { category: "network", rpc: -32603, legacy: "INTERNAL_SERVER_ERROR" },
      "internal/unknown": { category: "internal", rpc: -32603, legacy: "UNKNOWN_ERROR" },
  };
  /** Guards codes arriving on the wire: a newer frontend can send one this SDK doesn't know. */
  const isAirKitErrorCode = (code) => typeof code === "string" && Object.prototype.hasOwnProperty.call(AIRKIT_ERRORS, code);
  const CATEGORIES = new Set(Object.values(AIRKIT_ERRORS).map((e) => e.category));
  const isAirKitErrorCategory = (value) => typeof value === "string" && CATEGORIES.has(value);
  const legacyNameFor = (code) => AIRKIT_ERRORS[code].legacy;
  const rpcCodeFor = (code) => AIRKIT_ERRORS[code].rpc;

  var __classPrivateFieldSet$7 = (undefined && undefined.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
      if (kind === "m") throw new TypeError("Private method is not writable");
      if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
      if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
      return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
  };
  var __classPrivateFieldGet$7 = (undefined && undefined.__classPrivateFieldGet) || function (receiver, state, kind, f) {
      if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
      if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
      return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
  };
  var _AirKitError_category;
  /**
   * Public, partner-facing error. `code`/`category`/`eventId`/`data` are the
   * stable surface; `message` is developer-facing English (user copy is resolved
   * from the code inside the frontends, never here). `name` stays a legacy string
   * for SDKs that still `switch` on it; `cause` links the original and is never
   * serialised.
   */
  class AirKitError extends Error {
      constructor(code, message, options = {}) {
          super(message ?? code);
          _AirKitError_category.set(this, void 0);
          this.name = legacyNameFor(code);
          this.code = code;
          if (options.cause)
              this.cause = options.cause;
          if (options.eventId)
              this.eventId = options.eventId;
          if (options.data !== undefined)
              this.data = options.data;
          __classPrivateFieldSet$7(this, _AirKitError_category, options.category, "f");
      }
      get category() {
          return __classPrivateFieldGet$7(this, _AirKitError_category, "f") ?? AIRKIT_ERRORS[this.code].category;
      }
  }
  _AirKitError_category = new WeakMap();
  const isAirKitError = (value) => value instanceof AirKitError;

  // The set of legacy wire values `serializeError` can produce, derived from
  // the table's own `legacy` column rather than a hand-maintained list — it
  // can't drift from what the table actually emits.
  const LEGACY_NAME_SET = new Set(Object.values(AIRKIT_ERRORS).map((e) => e.legacy));
  const isLegacyName = (name) => typeof name === "string" && LEGACY_NAME_SET.has(name);

  const GENERIC_MESSAGE = "Something went wrong. Quote the eventId when contacting support.";
  /**
   * Coerce any thrown value into the wire envelope. Untyped errors leak nothing.
   *
   * `fallbackCode` replaces the emitted `error.code` when the error is
   * unclassified (`internal/unknown`) — a flow boundary's terminal code instead
   * of every catch along the way re-wrapping just to stamp one. The legacy
   * `errorName` is unaffected: it still passes a frozen name through, or
   * derives from the (possibly just-replaced) code.
   */
  function serializeError(err, eventId, fallbackCode) {
      const e = err instanceof AirKitError
          ? err
          : new AirKitError("internal/unknown", GENERIC_MESSAGE, { cause: ensureError(err) });
      const code = fallbackCode && e.code === "internal/unknown" ? fallbackCode : e.code;
      // Pass the thrown name through only when it is a frozen legacy wire name (so
      // pinned SDKs see exactly what they see today); every other name — including
      // the internal names added since — reaches a partner through its public code.
      const rawName = err?.name;
      const legacy = isLegacyName(rawName) ? rawName : legacyNameFor(code);
      return {
          success: false,
          error: {
              code,
              // `e.category` keeps a sender's category preserved by `fromErrorPayload`.
              category: code === e.code ? e.category : AIRKIT_ERRORS[code].category,
              message: e.message,
              eventId: eventId ?? e.eventId,
              data: e.data,
          },
          errorName: legacy,
          errorMessage: e.message,
      };
  }
  /**
   * Rebuild an `AirKitError` from a wire error object. Frontends deploy ahead of
   * pinned SDKs, so a code this build doesn't know becomes `internal/unknown`
   * but keeps the sender's `category` (partners fall back on it).
   */
  function fromErrorPayload(p, cause) {
      const known = isAirKitErrorCode(p.code);
      return new AirKitError(known ? p.code : "internal/unknown", p.message, {
          cause,
          eventId: p.eventId,
          // reason: wire payload is validated JSON; data is typed per-code by consumers.
          data: p.data,
          category: !known && isAirKitErrorCategory(p.category) ? p.category : undefined,
      });
  }
  function deserializeError(p) {
      if (!p.error)
          return new AirKitError("internal/unknown", p.errorMessage ?? GENERIC_MESSAGE);
      return fromErrorPayload(p.error);
  }
  /**
   * Assert a response envelope succeeded, else throw its wire error as an
   * `AirKitError` (the SDK-side inverse of `serializeError`). Narrows the payload
   * to its success variant on the happy path.
   */
  function assertSuccess(p) {
      if (!p.success)
          throw deserializeError(p);
  }

  const mocaDevnet = {
      id: 5151,
      name: "Moca Devnet",
      nativeCurrency: {
          decimals: 18,
          name: "Moca Network",
          symbol: "MOCA",
      },
      rpcUrls: {
          default: {
              http: ["https://devnet-rpc.mocachain.org"],
              webSocket: ["wss://devnet-rpc.mocachain.org"],
          },
      },
      blockExplorers: {
          default: { name: "Moca Devnet", url: "https://devnet-scan.mocachain.org" },
      },
      contracts: {
          multicall3: {
              address: "0xcA11bde05977b3631167028862bE2a173976CA11",
              blockCreated: 3837540,
          },
      },
      testnet: true,
  };
  const mocaTestnet = {
      id: 222888,
      name: "Moca Testnet",
      nativeCurrency: {
          decimals: 18,
          name: "Moca Network",
          symbol: "MOCA",
      },
      rpcUrls: {
          default: {
              http: ["https://rpc.testnet.mocachain.dev"],
              webSocket: ["wss://ws.testnet.mocachain.dev"],
          },
      },
      blockExplorers: {
          default: { name: "Moca Testnet", url: "https://testnet-scan.mocachain.org" },
      },
      contracts: {
          multicall3: {
              address: "0xcA11bde05977b3631167028862bE2a173976CA11",
              blockCreated: 1330259,
          },
      },
      testnet: true,
  };
  const mocaMainnet = {
      id: 2288,
      name: "Moca Mainnet",
      nativeCurrency: {
          decimals: 18,
          name: "Moca Network",
          symbol: "MOCA",
      },
      rpcUrls: {
          default: {
              http: ["https://rpc.mocachain.org"],
              webSocket: ["wss://rpc.mocachain.org/ws"],
          },
      },
      blockExplorers: {
          default: { name: "Moca Mainnet", url: "https://scan.mocachain.org" }, // TODO: need to confirm mainnet explorer
      },
      contracts: {
          multicall3: {
              address: "0xcA11bde05977b3631167028862bE2a173976CA11",
              blockCreated: 3668598,
          },
      },
      testnet: false,
  };

  const BUILD_ENV = {
      PRODUCTION: "production",
      UAT: "uat",
      STAGING: "staging",
      DEVELOPMENT: "development",
      SANDBOX: "sandbox",
  };
  const IFRAME_NAME_PREFIX_SET = [
      "air-wallet",
      "air-credential",
      "air-auth",
      "air-recovery",
  ]; // order defines the z-index from highest to lowest

  const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
  const bigIntReplacer = (_key, value) => {
      return typeof value === "bigint" ? value.toString() : value;
  };
  /**
   * Creates a window features string for `window.open`, based on the current screen size.
   * It tries to center the window and limits the size to the given max width and height.
   * Slightly reduces the size to avoid browser auto-resizing.
   */
  const getWindowFeatures = (maxWidth, maxHeight) => {
      const dualScreenLeft = window.screenLeft !== undefined ? window.screenLeft : window.screenX;
      const dualScreenTop = window.screenTop !== undefined ? window.screenTop : window.screenY;
      const w = window.innerWidth
          ? window.innerWidth
          : document.documentElement.clientWidth
              ? document.documentElement.clientWidth
              : window.screen.width;
      const h = window.innerHeight
          ? window.innerHeight
          : document.documentElement.clientHeight
              ? document.documentElement.clientHeight
              : window.screen.height;
      // 95% adjustment for mobile devices, some browser might resize the window
      const finalWidth = Math.min(w, maxWidth) * 0.95;
      const finalHeight = Math.min(h, maxHeight) * 0.95;
      const systemZoom = 1; // No reliable estimate
      const left = Math.abs((w - finalWidth) / 2 / systemZoom + dualScreenLeft);
      const top = Math.abs((h - finalHeight) / 2 / systemZoom + dualScreenTop);
      return `titlebar=0,toolbar=0,status=0,location=0,menubar=0,height=${finalHeight / systemZoom},width=${finalWidth / systemZoom},top=${top},left=${left}`;
  };

  const FONT_CDNS = ["https://fonts.googleapis.com", "https://fonts.gstatic.com"];
  const PRODUCTION_MAINNET_URLS = {
      authUrl: "https://account-mainnet.air3.com/auth/",
      walletUrl: "https://account-mainnet.air3.com/wallet/",
      recoveryUrl: "https://account-mainnet.air3.com/recovery/",
      credentialUrl: "https://account-mainnet.air3.com/credential/",
  };
  const AIR_URLS = {
      [BUILD_ENV.DEVELOPMENT]: {
          authUrl: "https://localhost:8200/auth/",
          walletUrl: "https://localhost:8200/wallet/",
          recoveryUrl: "https://localhost:8200/recovery/",
          credentialUrl: "https://localhost:8200/credential/",
      },
      [BUILD_ENV.STAGING]: {
          authUrl: "https://account.staging.air3.com/auth/",
          walletUrl: "https://account.staging.air3.com/wallet/",
          recoveryUrl: "https://account.staging.air3.com/recovery/",
          credentialUrl: "https://account.staging.air3.com/credential/",
      },
      [BUILD_ENV.UAT]: {
          authUrl: "https://account.uat.air3.com/auth/",
          walletUrl: "https://account.uat.air3.com/wallet/",
          recoveryUrl: "https://account.uat.air3.com/recovery/",
          credentialUrl: "https://account.uat.air3.com/credential/",
      },
      [BUILD_ENV.SANDBOX]: {
          authUrl: "https://account.sandbox-testnet.air3.com/auth/",
          walletUrl: "https://account.sandbox-testnet.air3.com/wallet/",
          recoveryUrl: "https://account.sandbox-testnet.air3.com/recovery/",
          credentialUrl: "https://account.sandbox-testnet.air3.com/credential/",
      },
      [BUILD_ENV.PRODUCTION]: {
          authUrl: "https://account.air3.com/auth/",
          walletUrl: "https://account.air3.com/wallet/",
          recoveryUrl: "https://account.air3.com/recovery/",
          credentialUrl: "https://account.air3.com/credential/",
      },
  };
  const getAirUrls = (buildEnv, credentialNetwork) => {
      if (buildEnv === BUILD_ENV.PRODUCTION && credentialNetwork === "mainnet") {
          return PRODUCTION_MAINNET_URLS;
      }
      return AIR_URLS[buildEnv];
  };
  /**
   * Injects dns-prefetch, preconnect, and prefetch link tags
   * for a given resource or page URL. Fetches only — nothing here evaluates the
   * target, so it is safe for URLs we later load as iframes.
   *
   * @param url - Full resource URL (e.g. "https://cdn.example.com/app.js")
   * @param options - Optional configuration
   *   prefetch?: boolean — disable if you only want connection warm-up
   *   as?: string — specify resource type for prefetch ("document", "script", "style", "font", etc.)
   */
  const addResourceHints = (url, options) => {
      try {
          const parsed = new URL(url, window.location.href);
          const isCrossOrigin = parsed.origin !== window.location.origin;
          const head = document.head;
          const addLink = (rel, href, as, crossOrigin) => {
              // Skip if a matching link already exists
              if (head.querySelector(`link[rel="${rel}"][href="${href}"]`))
                  return;
              const link = document.createElement("link");
              link.rel = rel;
              link.href = href;
              if (as)
                  link.as = as;
              if (crossOrigin)
                  link.crossOrigin = "anonymous";
              head.appendChild(link);
          };
          const hostname = parsed.hostname;
          // DNS Prefetch (scheme-less, safe for any protocol)
          addLink("dns-prefetch", `//${hostname}`);
          // Preconnect (TCP + TLS warm-up)
          addLink("preconnect", parsed.origin, undefined, isCrossOrigin);
          // Warms the HTTP cache only. Not speculation-rules `prerender`: these URLs
          // load as iframes, which can't activate a prerendered top-level document, so
          // it bought cache warming while also booting the target app in a throwaway
          // document. No `crossorigin`: that would force a CORS fetch and is less
          // likely to be reused by the iframe's own credentialed navigation.
          if (options?.prefetch !== false) {
              addLink("prefetch", parsed.href, options?.as ?? "document");
          }
      }
      catch (err) {
          log.warn("[addResourceHints] Invalid URL:", url, err);
      }
  };
  const isElement = (element) => element instanceof Element || element instanceof Document;
  const extractErrorHash = (message) => {
      if (!message)
          return "";
      // Format: "reason: 0x..."
      if (message.includes("reason:")) {
          const match = message.match(/reason:\s*(0x[a-fA-F0-9]+)/);
          return match ? match[1].trim() : "";
      }
      // Format: "UserOperation reverted during simulation with reason: 0x..."
      if (message.includes("with reason:")) {
          const match = message.match(/with reason:\s*(0x[a-fA-F0-9]+)/);
          return match ? match[1].trim() : "";
      }
      // Look for any 0x pattern that could be a hash
      const hexMatch = message.match(/(0x[a-fA-F0-9]{8,})/);
      return hexMatch ? hexMatch[1].trim() : "";
  };

  /**
   * @deprecated Use `AirKitError`. Kept as an alias so `err instanceof AirServiceError`
   * and `switch (err.name)` keep working; removed in the next major.
   */
  const AirServiceError = AirKitError;
  /** Bound the cause walk so a cyclic chain can't hang the caller. */
  const MAX_CAUSE_DEPTH = 5;
  const airPayloadOf = (value) => {
      const air = value?.data?.air;
      return air &&
          typeof air === "object" &&
          typeof air.code === "string" &&
          typeof air.message === "string"
          ? air
          : undefined;
  };
  /**
   * Get the `AirKitError` out of anything AIR Kit (or a library wrapping it)
   * rejects with: `AirService` methods, `provider.request(...)` (via
   * `data.air`), and wagmi / viem / ethers errors whose `cause` chain holds one
   * of those. Anything else becomes `internal/unknown`.
   */
  const ensureAirKitError = (error) => {
      let current = error;
      for (let depth = 0; depth < MAX_CAUSE_DEPTH && current; depth++) {
          if (isAirKitError(current))
              return current;
          const air = airPayloadOf(current);
          if (air)
              return fromErrorPayload(air, current instanceof Error ? current : undefined);
          current = current.cause;
      }
      return deserializeError(serializeError(error));
  };
  class ProviderRpcError extends Error {
      constructor(message) {
          super(message);
          this.metaMessages = [];
      }
  }
  class UserRejectedRequestError extends ProviderRpcError {
      constructor() {
          super(...arguments);
          this.code = 4001;
          this.name = "UserRejectedRequestError";
      }
  }
  class UnauthorizedProviderError extends ProviderRpcError {
      constructor() {
          super(...arguments);
          this.code = 4100;
          this.name = "UnauthorizedProviderError";
      }
  }
  class UnsupportedProviderMethodError extends ProviderRpcError {
      constructor() {
          super(...arguments);
          this.code = 4200;
          this.name = "UnsupportedProviderMethodError";
      }
  }
  class ProviderDisconnectedError extends ProviderRpcError {
      constructor() {
          super(...arguments);
          this.code = 4900;
          this.name = "ProviderDisconnectedError";
      }
  }
  class ChainDisconnectedError extends ProviderRpcError {
      constructor() {
          super(...arguments);
          this.code = 4901;
          this.name = "ChainDisconnectedError";
      }
  }
  class SwitchChainError extends ProviderRpcError {
      constructor() {
          super(...arguments);
          this.code = 4902;
          this.name = "SwitchChainError";
      }
  }
  class TransactionRejectedRpcError extends ProviderRpcError {
      constructor(message) {
          // Remove the "Version: viem@x.x.x" suffix if present
          const cleanMessage = message.replace(/\nVersion:.*$/, "");
          super(cleanMessage);
          this.code = -32003;
          this.name = "TransactionRejectedRpcError";
          // Parse the error hash from the message
          this.metaMessages.push(extractErrorHash(cleanMessage));
      }
  }
  class InvalidRequestRpcError extends ProviderRpcError {
      constructor() {
          super(...arguments);
          this.code = -32600;
          this.name = "InvalidRequestRpcError";
      }
  }
  class MethodNotFoundRpcError extends ProviderRpcError {
      constructor() {
          super(...arguments);
          this.code = -32601;
          this.name = "MethodNotFoundRpcError";
      }
  }
  class InvalidParamsRpcError extends ProviderRpcError {
      constructor() {
          super(...arguments);
          this.code = -32602;
          this.name = "InvalidParamsRpcError";
      }
  }
  class InternalRpcError extends ProviderRpcError {
      constructor() {
          super(...arguments);
          this.code = -32603;
          this.name = "InternalRpcError";
      }
  }
  /**
   * @deprecated Duck-types on the legacy `errorCode`/`errorMessage` provider
   * fields. New code reads `payload.error` and maps via `rpcCodeFor`. Kept public
   * until the next major.
   */
  function ensureProviderRpcError(value) {
      if (value instanceof ProviderRpcError) {
          return value;
      }
      if (typeof value === "object" &&
          value !== null &&
          "errorCode" in value &&
          "errorMessage" in value &&
          typeof value.errorCode === "number" &&
          typeof value.errorMessage === "string") {
          // A well-formed code carries its message straight through; the JSON dump
          // below is only for genuinely unstructured thrown values. `default` covers
          // -32603 and any other code without a dedicated class.
          const { errorCode, errorMessage } = value;
          switch (errorCode) {
              case 4001:
                  return new UserRejectedRequestError(errorMessage);
              case 4100:
                  return new UnauthorizedProviderError(errorMessage);
              case 4200:
                  return new UnsupportedProviderMethodError(errorMessage);
              case 4900:
                  return new ProviderDisconnectedError(errorMessage);
              case 4901:
                  return new ChainDisconnectedError(errorMessage);
              case 4902:
                  return new SwitchChainError(errorMessage);
              case -32003:
                  return new TransactionRejectedRpcError(errorMessage);
              case -32600:
                  return new InvalidRequestRpcError(errorMessage);
              case -32601:
                  return new MethodNotFoundRpcError(errorMessage);
              case -32602:
                  return new InvalidParamsRpcError(errorMessage);
              default:
                  return new InternalRpcError(errorMessage);
          }
      }
      let stringified = "[Unable to stringify the thrown value]";
      try {
          stringified = JSON.stringify(value);
      }
      catch {
          // ignoring failed stringify
      }
      return new InternalRpcError(`Invalid value for ProviderRpcError: ${stringified}`);
  }

  /******************************************************************************
  Copyright (c) Microsoft Corporation.

  Permission to use, copy, modify, and/or distribute this software for any
  purpose with or without fee is hereby granted.

  THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
  REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
  AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
  INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
  LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
  OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
  PERFORMANCE OF THIS SOFTWARE.
  ***************************************************************************** */
  /* global Reflect, Promise, SuppressedError, Symbol, Iterator */

  var extendStatics = function(d, b) {
    extendStatics = Object.setPrototypeOf ||
        ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
        function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
    return extendStatics(d, b);
  };

  function __extends(d, b) {
    if (typeof b !== "function" && b !== null)
        throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
    extendStatics(d, b);
    function __() { this.constructor = d; }
    d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
  }

  function __values(o) {
    var s = typeof Symbol === "function" && Symbol.iterator, m = s && o[s], i = 0;
    if (m) return m.call(o);
    if (o && typeof o.length === "number") return {
        next: function () {
            if (o && i >= o.length) o = void 0;
            return { value: o && o[i++], done: !o };
        }
    };
    throw new TypeError(s ? "Object is not iterable." : "Symbol.iterator is not defined.");
  }

  function __read(o, n) {
    var m = typeof Symbol === "function" && o[Symbol.iterator];
    if (!m) return o;
    var i = m.call(o), r, ar = [], e;
    try {
        while ((n === void 0 || n-- > 0) && !(r = i.next()).done) ar.push(r.value);
    }
    catch (error) { e = { error: error }; }
    finally {
        try {
            if (r && !r.done && (m = i["return"])) m.call(i);
        }
        finally { if (e) throw e.error; }
    }
    return ar;
  }

  function __spreadArray(to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
  }

  typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
    var e = new Error(message);
    return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
  };

  function isFunction(value) {
      return typeof value === 'function';
  }

  function createErrorClass(createImpl) {
      var _super = function (instance) {
          Error.call(instance);
          instance.stack = new Error().stack;
      };
      var ctorFunc = createImpl(_super);
      ctorFunc.prototype = Object.create(Error.prototype);
      ctorFunc.prototype.constructor = ctorFunc;
      return ctorFunc;
  }

  var UnsubscriptionError = createErrorClass(function (_super) {
      return function UnsubscriptionErrorImpl(errors) {
          _super(this);
          this.message = errors
              ? errors.length + " errors occurred during unsubscription:\n" + errors.map(function (err, i) { return i + 1 + ") " + err.toString(); }).join('\n  ')
              : '';
          this.name = 'UnsubscriptionError';
          this.errors = errors;
      };
  });

  function arrRemove(arr, item) {
      if (arr) {
          var index = arr.indexOf(item);
          0 <= index && arr.splice(index, 1);
      }
  }

  var Subscription = (function () {
      function Subscription(initialTeardown) {
          this.initialTeardown = initialTeardown;
          this.closed = false;
          this._parentage = null;
          this._finalizers = null;
      }
      Subscription.prototype.unsubscribe = function () {
          var e_1, _a, e_2, _b;
          var errors;
          if (!this.closed) {
              this.closed = true;
              var _parentage = this._parentage;
              if (_parentage) {
                  this._parentage = null;
                  if (Array.isArray(_parentage)) {
                      try {
                          for (var _parentage_1 = __values(_parentage), _parentage_1_1 = _parentage_1.next(); !_parentage_1_1.done; _parentage_1_1 = _parentage_1.next()) {
                              var parent_1 = _parentage_1_1.value;
                              parent_1.remove(this);
                          }
                      }
                      catch (e_1_1) { e_1 = { error: e_1_1 }; }
                      finally {
                          try {
                              if (_parentage_1_1 && !_parentage_1_1.done && (_a = _parentage_1.return)) _a.call(_parentage_1);
                          }
                          finally { if (e_1) throw e_1.error; }
                      }
                  }
                  else {
                      _parentage.remove(this);
                  }
              }
              var initialFinalizer = this.initialTeardown;
              if (isFunction(initialFinalizer)) {
                  try {
                      initialFinalizer();
                  }
                  catch (e) {
                      errors = e instanceof UnsubscriptionError ? e.errors : [e];
                  }
              }
              var _finalizers = this._finalizers;
              if (_finalizers) {
                  this._finalizers = null;
                  try {
                      for (var _finalizers_1 = __values(_finalizers), _finalizers_1_1 = _finalizers_1.next(); !_finalizers_1_1.done; _finalizers_1_1 = _finalizers_1.next()) {
                          var finalizer = _finalizers_1_1.value;
                          try {
                              execFinalizer(finalizer);
                          }
                          catch (err) {
                              errors = errors !== null && errors !== void 0 ? errors : [];
                              if (err instanceof UnsubscriptionError) {
                                  errors = __spreadArray(__spreadArray([], __read(errors)), __read(err.errors));
                              }
                              else {
                                  errors.push(err);
                              }
                          }
                      }
                  }
                  catch (e_2_1) { e_2 = { error: e_2_1 }; }
                  finally {
                      try {
                          if (_finalizers_1_1 && !_finalizers_1_1.done && (_b = _finalizers_1.return)) _b.call(_finalizers_1);
                      }
                      finally { if (e_2) throw e_2.error; }
                  }
              }
              if (errors) {
                  throw new UnsubscriptionError(errors);
              }
          }
      };
      Subscription.prototype.add = function (teardown) {
          var _a;
          if (teardown && teardown !== this) {
              if (this.closed) {
                  execFinalizer(teardown);
              }
              else {
                  if (teardown instanceof Subscription) {
                      if (teardown.closed || teardown._hasParent(this)) {
                          return;
                      }
                      teardown._addParent(this);
                  }
                  (this._finalizers = (_a = this._finalizers) !== null && _a !== void 0 ? _a : []).push(teardown);
              }
          }
      };
      Subscription.prototype._hasParent = function (parent) {
          var _parentage = this._parentage;
          return _parentage === parent || (Array.isArray(_parentage) && _parentage.includes(parent));
      };
      Subscription.prototype._addParent = function (parent) {
          var _parentage = this._parentage;
          this._parentage = Array.isArray(_parentage) ? (_parentage.push(parent), _parentage) : _parentage ? [_parentage, parent] : parent;
      };
      Subscription.prototype._removeParent = function (parent) {
          var _parentage = this._parentage;
          if (_parentage === parent) {
              this._parentage = null;
          }
          else if (Array.isArray(_parentage)) {
              arrRemove(_parentage, parent);
          }
      };
      Subscription.prototype.remove = function (teardown) {
          var _finalizers = this._finalizers;
          _finalizers && arrRemove(_finalizers, teardown);
          if (teardown instanceof Subscription) {
              teardown._removeParent(this);
          }
      };
      Subscription.EMPTY = (function () {
          var empty = new Subscription();
          empty.closed = true;
          return empty;
      })();
      return Subscription;
  }());
  var EMPTY_SUBSCRIPTION = Subscription.EMPTY;
  function isSubscription(value) {
      return (value instanceof Subscription ||
          (value && 'closed' in value && isFunction(value.remove) && isFunction(value.add) && isFunction(value.unsubscribe)));
  }
  function execFinalizer(finalizer) {
      if (isFunction(finalizer)) {
          finalizer();
      }
      else {
          finalizer.unsubscribe();
      }
  }

  var config = {
      Promise: undefined};

  var timeoutProvider = {
      setTimeout: function (handler, timeout) {
          var args = [];
          for (var _i = 2; _i < arguments.length; _i++) {
              args[_i - 2] = arguments[_i];
          }
          return setTimeout.apply(void 0, __spreadArray([handler, timeout], __read(args)));
      },
      clearTimeout: function (handle) {
          return (clearTimeout)(handle);
      },
      delegate: undefined,
  };

  function reportUnhandledError(err) {
      timeoutProvider.setTimeout(function () {
          {
              throw err;
          }
      });
  }

  function noop() { }

  function errorContext(cb) {
      {
          cb();
      }
  }

  var Subscriber = (function (_super) {
      __extends(Subscriber, _super);
      function Subscriber(destination) {
          var _this = _super.call(this) || this;
          _this.isStopped = false;
          if (destination) {
              _this.destination = destination;
              if (isSubscription(destination)) {
                  destination.add(_this);
              }
          }
          else {
              _this.destination = EMPTY_OBSERVER;
          }
          return _this;
      }
      Subscriber.create = function (next, error, complete) {
          return new SafeSubscriber(next, error, complete);
      };
      Subscriber.prototype.next = function (value) {
          if (this.isStopped) ;
          else {
              this._next(value);
          }
      };
      Subscriber.prototype.error = function (err) {
          if (this.isStopped) ;
          else {
              this.isStopped = true;
              this._error(err);
          }
      };
      Subscriber.prototype.complete = function () {
          if (this.isStopped) ;
          else {
              this.isStopped = true;
              this._complete();
          }
      };
      Subscriber.prototype.unsubscribe = function () {
          if (!this.closed) {
              this.isStopped = true;
              _super.prototype.unsubscribe.call(this);
              this.destination = null;
          }
      };
      Subscriber.prototype._next = function (value) {
          this.destination.next(value);
      };
      Subscriber.prototype._error = function (err) {
          try {
              this.destination.error(err);
          }
          finally {
              this.unsubscribe();
          }
      };
      Subscriber.prototype._complete = function () {
          try {
              this.destination.complete();
          }
          finally {
              this.unsubscribe();
          }
      };
      return Subscriber;
  }(Subscription));
  var ConsumerObserver = (function () {
      function ConsumerObserver(partialObserver) {
          this.partialObserver = partialObserver;
      }
      ConsumerObserver.prototype.next = function (value) {
          var partialObserver = this.partialObserver;
          if (partialObserver.next) {
              try {
                  partialObserver.next(value);
              }
              catch (error) {
                  handleUnhandledError(error);
              }
          }
      };
      ConsumerObserver.prototype.error = function (err) {
          var partialObserver = this.partialObserver;
          if (partialObserver.error) {
              try {
                  partialObserver.error(err);
              }
              catch (error) {
                  handleUnhandledError(error);
              }
          }
          else {
              handleUnhandledError(err);
          }
      };
      ConsumerObserver.prototype.complete = function () {
          var partialObserver = this.partialObserver;
          if (partialObserver.complete) {
              try {
                  partialObserver.complete();
              }
              catch (error) {
                  handleUnhandledError(error);
              }
          }
      };
      return ConsumerObserver;
  }());
  var SafeSubscriber = (function (_super) {
      __extends(SafeSubscriber, _super);
      function SafeSubscriber(observerOrNext, error, complete) {
          var _this = _super.call(this) || this;
          var partialObserver;
          if (isFunction(observerOrNext) || !observerOrNext) {
              partialObserver = {
                  next: (observerOrNext !== null && observerOrNext !== void 0 ? observerOrNext : undefined),
                  error: error !== null && error !== void 0 ? error : undefined,
                  complete: complete !== null && complete !== void 0 ? complete : undefined,
              };
          }
          else {
              {
                  partialObserver = observerOrNext;
              }
          }
          _this.destination = new ConsumerObserver(partialObserver);
          return _this;
      }
      return SafeSubscriber;
  }(Subscriber));
  function handleUnhandledError(error) {
      {
          reportUnhandledError(error);
      }
  }
  function defaultErrorHandler(err) {
      throw err;
  }
  var EMPTY_OBSERVER = {
      closed: true,
      next: noop,
      error: defaultErrorHandler,
      complete: noop,
  };

  var observable = (function () { return (typeof Symbol === 'function' && Symbol.observable) || '@@observable'; })();

  function identity(x) {
      return x;
  }

  function pipeFromArray(fns) {
      if (fns.length === 0) {
          return identity;
      }
      if (fns.length === 1) {
          return fns[0];
      }
      return function piped(input) {
          return fns.reduce(function (prev, fn) { return fn(prev); }, input);
      };
  }

  var Observable = (function () {
      function Observable(subscribe) {
          if (subscribe) {
              this._subscribe = subscribe;
          }
      }
      Observable.prototype.lift = function (operator) {
          var observable = new Observable();
          observable.source = this;
          observable.operator = operator;
          return observable;
      };
      Observable.prototype.subscribe = function (observerOrNext, error, complete) {
          var _this = this;
          var subscriber = isSubscriber(observerOrNext) ? observerOrNext : new SafeSubscriber(observerOrNext, error, complete);
          errorContext(function () {
              var _a = _this, operator = _a.operator, source = _a.source;
              subscriber.add(operator
                  ?
                      operator.call(subscriber, source)
                  : source
                      ?
                          _this._subscribe(subscriber)
                      :
                          _this._trySubscribe(subscriber));
          });
          return subscriber;
      };
      Observable.prototype._trySubscribe = function (sink) {
          try {
              return this._subscribe(sink);
          }
          catch (err) {
              sink.error(err);
          }
      };
      Observable.prototype.forEach = function (next, promiseCtor) {
          var _this = this;
          promiseCtor = getPromiseCtor(promiseCtor);
          return new promiseCtor(function (resolve, reject) {
              var subscriber = new SafeSubscriber({
                  next: function (value) {
                      try {
                          next(value);
                      }
                      catch (err) {
                          reject(err);
                          subscriber.unsubscribe();
                      }
                  },
                  error: reject,
                  complete: resolve,
              });
              _this.subscribe(subscriber);
          });
      };
      Observable.prototype._subscribe = function (subscriber) {
          var _a;
          return (_a = this.source) === null || _a === void 0 ? void 0 : _a.subscribe(subscriber);
      };
      Observable.prototype[observable] = function () {
          return this;
      };
      Observable.prototype.pipe = function () {
          var operations = [];
          for (var _i = 0; _i < arguments.length; _i++) {
              operations[_i] = arguments[_i];
          }
          return pipeFromArray(operations)(this);
      };
      Observable.prototype.toPromise = function (promiseCtor) {
          var _this = this;
          promiseCtor = getPromiseCtor(promiseCtor);
          return new promiseCtor(function (resolve, reject) {
              var value;
              _this.subscribe(function (x) { return (value = x); }, function (err) { return reject(err); }, function () { return resolve(value); });
          });
      };
      Observable.create = function (subscribe) {
          return new Observable(subscribe);
      };
      return Observable;
  }());
  function getPromiseCtor(promiseCtor) {
      var _a;
      return (_a = promiseCtor !== null && promiseCtor !== void 0 ? promiseCtor : config.Promise) !== null && _a !== void 0 ? _a : Promise;
  }
  function isObserver(value) {
      return value && isFunction(value.next) && isFunction(value.error) && isFunction(value.complete);
  }
  function isSubscriber(value) {
      return (value && value instanceof Subscriber) || (isObserver(value) && isSubscription(value));
  }

  function hasLift(source) {
      return isFunction(source === null || source === void 0 ? void 0 : source.lift);
  }
  function operate(init) {
      return function (source) {
          if (hasLift(source)) {
              return source.lift(function (liftedSource) {
                  try {
                      return init(liftedSource, this);
                  }
                  catch (err) {
                      this.error(err);
                  }
              });
          }
          throw new TypeError('Unable to lift unknown Observable type');
      };
  }

  function createOperatorSubscriber(destination, onNext, onComplete, onError, onFinalize) {
      return new OperatorSubscriber(destination, onNext, onComplete, onError, onFinalize);
  }
  var OperatorSubscriber = (function (_super) {
      __extends(OperatorSubscriber, _super);
      function OperatorSubscriber(destination, onNext, onComplete, onError, onFinalize, shouldUnsubscribe) {
          var _this = _super.call(this, destination) || this;
          _this.onFinalize = onFinalize;
          _this.shouldUnsubscribe = shouldUnsubscribe;
          _this._next = onNext
              ? function (value) {
                  try {
                      onNext(value);
                  }
                  catch (err) {
                      destination.error(err);
                  }
              }
              : _super.prototype._next;
          _this._error = onError
              ? function (err) {
                  try {
                      onError(err);
                  }
                  catch (err) {
                      destination.error(err);
                  }
                  finally {
                      this.unsubscribe();
                  }
              }
              : _super.prototype._error;
          _this._complete = onComplete
              ? function () {
                  try {
                      onComplete();
                  }
                  catch (err) {
                      destination.error(err);
                  }
                  finally {
                      this.unsubscribe();
                  }
              }
              : _super.prototype._complete;
          return _this;
      }
      OperatorSubscriber.prototype.unsubscribe = function () {
          var _a;
          if (!this.shouldUnsubscribe || this.shouldUnsubscribe()) {
              var closed_1 = this.closed;
              _super.prototype.unsubscribe.call(this);
              !closed_1 && ((_a = this.onFinalize) === null || _a === void 0 ? void 0 : _a.call(this));
          }
      };
      return OperatorSubscriber;
  }(Subscriber));

  var ObjectUnsubscribedError = createErrorClass(function (_super) {
      return function ObjectUnsubscribedErrorImpl() {
          _super(this);
          this.name = 'ObjectUnsubscribedError';
          this.message = 'object unsubscribed';
      };
  });

  var Subject = (function (_super) {
      __extends(Subject, _super);
      function Subject() {
          var _this = _super.call(this) || this;
          _this.closed = false;
          _this.currentObservers = null;
          _this.observers = [];
          _this.isStopped = false;
          _this.hasError = false;
          _this.thrownError = null;
          return _this;
      }
      Subject.prototype.lift = function (operator) {
          var subject = new AnonymousSubject(this, this);
          subject.operator = operator;
          return subject;
      };
      Subject.prototype._throwIfClosed = function () {
          if (this.closed) {
              throw new ObjectUnsubscribedError();
          }
      };
      Subject.prototype.next = function (value) {
          var _this = this;
          errorContext(function () {
              var e_1, _a;
              _this._throwIfClosed();
              if (!_this.isStopped) {
                  if (!_this.currentObservers) {
                      _this.currentObservers = Array.from(_this.observers);
                  }
                  try {
                      for (var _b = __values(_this.currentObservers), _c = _b.next(); !_c.done; _c = _b.next()) {
                          var observer = _c.value;
                          observer.next(value);
                      }
                  }
                  catch (e_1_1) { e_1 = { error: e_1_1 }; }
                  finally {
                      try {
                          if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
                      }
                      finally { if (e_1) throw e_1.error; }
                  }
              }
          });
      };
      Subject.prototype.error = function (err) {
          var _this = this;
          errorContext(function () {
              _this._throwIfClosed();
              if (!_this.isStopped) {
                  _this.hasError = _this.isStopped = true;
                  _this.thrownError = err;
                  var observers = _this.observers;
                  while (observers.length) {
                      observers.shift().error(err);
                  }
              }
          });
      };
      Subject.prototype.complete = function () {
          var _this = this;
          errorContext(function () {
              _this._throwIfClosed();
              if (!_this.isStopped) {
                  _this.isStopped = true;
                  var observers = _this.observers;
                  while (observers.length) {
                      observers.shift().complete();
                  }
              }
          });
      };
      Subject.prototype.unsubscribe = function () {
          this.isStopped = this.closed = true;
          this.observers = this.currentObservers = null;
      };
      Object.defineProperty(Subject.prototype, "observed", {
          get: function () {
              var _a;
              return ((_a = this.observers) === null || _a === void 0 ? void 0 : _a.length) > 0;
          },
          enumerable: false,
          configurable: true
      });
      Subject.prototype._trySubscribe = function (subscriber) {
          this._throwIfClosed();
          return _super.prototype._trySubscribe.call(this, subscriber);
      };
      Subject.prototype._subscribe = function (subscriber) {
          this._throwIfClosed();
          this._checkFinalizedStatuses(subscriber);
          return this._innerSubscribe(subscriber);
      };
      Subject.prototype._innerSubscribe = function (subscriber) {
          var _this = this;
          var _a = this, hasError = _a.hasError, isStopped = _a.isStopped, observers = _a.observers;
          if (hasError || isStopped) {
              return EMPTY_SUBSCRIPTION;
          }
          this.currentObservers = null;
          observers.push(subscriber);
          return new Subscription(function () {
              _this.currentObservers = null;
              arrRemove(observers, subscriber);
          });
      };
      Subject.prototype._checkFinalizedStatuses = function (subscriber) {
          var _a = this, hasError = _a.hasError, thrownError = _a.thrownError, isStopped = _a.isStopped;
          if (hasError) {
              subscriber.error(thrownError);
          }
          else if (isStopped) {
              subscriber.complete();
          }
      };
      Subject.prototype.asObservable = function () {
          var observable = new Observable();
          observable.source = this;
          return observable;
      };
      Subject.create = function (destination, source) {
          return new AnonymousSubject(destination, source);
      };
      return Subject;
  }(Observable));
  var AnonymousSubject = (function (_super) {
      __extends(AnonymousSubject, _super);
      function AnonymousSubject(destination, source) {
          var _this = _super.call(this) || this;
          _this.destination = destination;
          _this.source = source;
          return _this;
      }
      AnonymousSubject.prototype.next = function (value) {
          var _a, _b;
          (_b = (_a = this.destination) === null || _a === void 0 ? void 0 : _a.next) === null || _b === void 0 ? void 0 : _b.call(_a, value);
      };
      AnonymousSubject.prototype.error = function (err) {
          var _a, _b;
          (_b = (_a = this.destination) === null || _a === void 0 ? void 0 : _a.error) === null || _b === void 0 ? void 0 : _b.call(_a, err);
      };
      AnonymousSubject.prototype.complete = function () {
          var _a, _b;
          (_b = (_a = this.destination) === null || _a === void 0 ? void 0 : _a.complete) === null || _b === void 0 ? void 0 : _b.call(_a);
      };
      AnonymousSubject.prototype._subscribe = function (subscriber) {
          var _a, _b;
          return (_b = (_a = this.source) === null || _a === void 0 ? void 0 : _a.subscribe(subscriber)) !== null && _b !== void 0 ? _b : EMPTY_SUBSCRIPTION;
      };
      return AnonymousSubject;
  }(Subject));

  var BehaviorSubject = (function (_super) {
      __extends(BehaviorSubject, _super);
      function BehaviorSubject(_value) {
          var _this = _super.call(this) || this;
          _this._value = _value;
          return _this;
      }
      Object.defineProperty(BehaviorSubject.prototype, "value", {
          get: function () {
              return this.getValue();
          },
          enumerable: false,
          configurable: true
      });
      BehaviorSubject.prototype._subscribe = function (subscriber) {
          var subscription = _super.prototype._subscribe.call(this, subscriber);
          !subscription.closed && subscriber.next(this._value);
          return subscription;
      };
      BehaviorSubject.prototype.getValue = function () {
          var _a = this, hasError = _a.hasError, thrownError = _a.thrownError, _value = _a._value;
          if (hasError) {
              throw thrownError;
          }
          this._throwIfClosed();
          return _value;
      };
      BehaviorSubject.prototype.next = function (value) {
          _super.prototype.next.call(this, (this._value = value));
      };
      return BehaviorSubject;
  }(Subject));

  var EmptyError = createErrorClass(function (_super) {
      return function EmptyErrorImpl() {
          _super(this);
          this.name = 'EmptyError';
          this.message = 'no elements in sequence';
      };
  });

  function firstValueFrom(source, config) {
      return new Promise(function (resolve, reject) {
          var subscriber = new SafeSubscriber({
              next: function (value) {
                  resolve(value);
                  subscriber.unsubscribe();
              },
              error: reject,
              complete: function () {
                  {
                      reject(new EmptyError());
                  }
              },
          });
          source.subscribe(subscriber);
      });
  }

  function map(project, thisArg) {
      return operate(function (source, subscriber) {
          var index = 0;
          source.subscribe(createOperatorSubscriber(subscriber, function (value) {
              subscriber.next(project.call(thisArg, value, index++));
          }));
      });
  }

  function filter(predicate, thisArg) {
      return operate(function (source, subscriber) {
          var index = 0;
          source.subscribe(createOperatorSubscriber(subscriber, function (value) { return predicate.call(thisArg, value, index++) && subscriber.next(value); }));
      });
  }

  function throwIfEmpty(errorFactory) {
      if (errorFactory === void 0) { errorFactory = defaultErrorFactory; }
      return operate(function (source, subscriber) {
          var hasValue = false;
          source.subscribe(createOperatorSubscriber(subscriber, function (value) {
              hasValue = true;
              subscriber.next(value);
          }, function () { return (hasValue ? subscriber.complete() : subscriber.error(errorFactory())); }));
      });
  }
  function defaultErrorFactory() {
      return new EmptyError();
  }

  function waitForMatch(source, predicate, createEmptyError) {
      return firstValueFrom(source.pipe(filter(predicate), throwIfEmpty(createEmptyError)));
  }

  class OutgoingMessageEvent extends MessageEvent {
  }
  class MessageServiceBase {
      get events$() {
          return this._events$;
      }
      get messages$() {
          return this._messages$;
      }
      get isOpen() {
          return this._isOpen$.value;
      }
      async waitUntilOpen() {
          if (this.isOpen)
              return;
          await firstValueFrom(this._isOpen$.pipe(filter(Boolean)));
      }
      constructor(name, allowedMessageTypes) {
          this.name = name;
          this.allowedMessageTypes = allowedMessageTypes;
          this.closeListener = null;
          this._isOpen$ = new BehaviorSubject(false);
          this.isOpen$ = this._isOpen$.asObservable();
      }
      static _getName(name, targetName) {
          return `${name} Service: ${targetName} Channel`;
      }
      closedError() {
          return new AirKitError("network/channel-closed", `[${this.name}] closed before a matching message arrived`);
      }
      waitForMessage(match) {
          if (!this._messages$)
              throw this.closedError();
          return waitForMatch(this._messages$, this.toPredicate(match), () => this.closedError());
      }
      waitForEvent(match) {
          if (!this._events$)
              throw this.closedError();
          const predicate = typeof match === "function" ? match : (ev) => ev.data.type === match;
          return waitForMatch(this._events$, predicate, () => this.closedError());
      }
      async request(message, match, { transfer, source, timeoutMs } = {}) {
          await this.waitUntilOpen();
          if (!this._events$)
              throw this.closedError();
          const predicate = this.toPredicate(match);
          const pending = waitForMatch(this._events$, (ev) => (source === undefined || ev.source === source) && predicate(ev.data), () => this.closedError()).then((ev) => ev.data);
          let timer;
          const timeout = timeoutMs === undefined
              ? undefined
              : new Promise((_, reject) => {
                  timer = setTimeout(() => {
                      reject(new AirKitError("network/timeout", `[${this.name}] no response in time`));
                  }, timeoutMs);
              });
          try {
              await this.sendMessage(message, transfer);
              return await (timeout ? Promise.race([pending, timeout]) : pending);
          }
          catch (err) {
              void pending.catch(() => undefined);
              throw err;
          }
          finally {
              clearTimeout(timer);
          }
      }
      async _open(target) {
          await this.close();
          this.eventSubject = new Subject();
          this._events$ = this.eventSubject.asObservable();
          this._messages$ = this.eventSubject.pipe(map((ev) => ev.data));
          this._events$.subscribe((event) => {
              const sentOrReceived = event instanceof OutgoingMessageEvent ? "sent" : "received";
              log.debug(`[${this.name}] Message ${sentOrReceived}:`, JSON.stringify(event.data, bigIntReplacer));
          });
          const handleMessage = async (ev) => {
              if ((this.targetOrigin && ev.origin !== this.targetOrigin) ||
                  !ev.data ||
                  !(ev.data instanceof Object))
                  return;
              if (this.isMessageAllowed(ev.data)) {
                  await this.onBeforeEvent(ev);
                  this.eventSubject.next(ev);
              }
          };
          if (target instanceof MessagePort) {
              this.messagePort = target;
              target.onmessage = handleMessage;
              this.closeListener = async () => {
                  this.messagePort?.close();
                  this.messagePort = undefined;
              };
          }
          else if (target instanceof BroadcastChannel) {
              this.messageChannel = target;
              target.onmessage = handleMessage;
              this.closeListener = async () => {
                  this.messageChannel?.close();
                  this.messageChannel = undefined;
              };
          }
          else {
              this.targetWindow = target.window;
              this.targetOrigin = target.origin;
              window.addEventListener("message", handleMessage);
              this.closeListener = async () => {
                  window.removeEventListener("message", handleMessage);
              };
          }
          this._isOpen$.next(true);
      }
      isMessageAllowed(message) {
          return this.allowedMessageTypes.includes(message.type);
      }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      async onBeforeEvent(_event) {
          // by default not used
      }
      async close() {
          if (this.closeListener) {
              await this.closeListener();
              this.closeListener = null;
          }
          if (this.eventSubject && !this.eventSubject.closed) {
              this.eventSubject.complete();
          }
          if (this._isOpen$.value)
              this._isOpen$.next(false);
      }
      createErrorResponseMessage(type, error) {
          return { type, payload: serializeError(error) };
      }
      async sendMessage(message, transfer) {
          // To prevent any non-cloneable objects causing errors in postMessage
          const clonedMessage = this.deepClone(message);
          if (this.messagePort) {
              this.messagePort.postMessage(clonedMessage);
          }
          else if (this.messageChannel) {
              this.messageChannel.postMessage(clonedMessage);
          }
          else if (this.targetWindow && this.targetOrigin) {
              this.targetWindow.postMessage(clonedMessage, this.targetOrigin, transfer);
          }
          else {
              log.debug(`[${this.name}] Not opened yet`);
              return;
          }
          this.eventSubject.next(new OutgoingMessageEvent("message", { data: clonedMessage, origin: window.origin }));
      }
      deepClone(message) {
          try {
              return JSON.parse(JSON.stringify(message, bigIntReplacer));
          }
          catch (e) {
              log.warn("Error generating cloneable message", e);
              return message;
          }
      }
      toPredicate(match) {
          return typeof match === "function" ? match : (msg) => msg.type === match;
      }
  }

  var AirWalletProviderMessageTypes;
  (function (AirWalletProviderMessageTypes) {
      AirWalletProviderMessageTypes["REQUEST"] = "JRPC_REQUEST";
      AirWalletProviderMessageTypes["RESPONSE"] = "JRPC_RESPONSE";
      AirWalletProviderMessageTypes["EVENT"] = "JRPC_EVENT";
  })(AirWalletProviderMessageTypes || (AirWalletProviderMessageTypes = {}));

  var __classPrivateFieldGet$6 = (undefined && undefined.__classPrivateFieldGet) || function (receiver, state, kind, f) {
      if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
      if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
      return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
  };
  var __classPrivateFieldSet$6 = (undefined && undefined.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
      if (kind === "m") throw new TypeError("Private method is not writable");
      if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
      if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
      return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
  };
  var _a$4, _ProviderMessageService_instance;
  const ALLOWED_PROVIDER_MESSAGES = [
      AirWalletProviderMessageTypes.RESPONSE,
      AirWalletProviderMessageTypes.EVENT,
  ];
  class ProviderMessageService extends MessageServiceBase {
      static create() {
          if (!__classPrivateFieldGet$6(this, _a$4, "f", _ProviderMessageService_instance)) {
              __classPrivateFieldSet$6(this, _a$4, new _a$4("Embed Service: Provider Channel", ALLOWED_PROVIDER_MESSAGES), "f", _ProviderMessageService_instance);
          }
          return __classPrivateFieldGet$6(this, _a$4, "f", _ProviderMessageService_instance);
      }
      async open(walletIframe) {
          const origin = new URL(walletIframe.src).origin;
          const contentWindow = walletIframe.contentWindow;
          invariant(contentWindow, "Provider iframe has no content window");
          await super._open({ window: contentWindow, origin });
      }
      async sendWalletProviderRequest(payload) {
          return this.request({
              type: AirWalletProviderMessageTypes.REQUEST,
              payload,
          }, (msg) => msg.type === AirWalletProviderMessageTypes.RESPONSE &&
              msg.payload.method === payload.method &&
              msg.payload.requestId === payload.requestId);
      }
  }
  _a$4 = ProviderMessageService;
  _ProviderMessageService_instance = { value: void 0 };

  var __classPrivateFieldGet$5 = (undefined && undefined.__classPrivateFieldGet) || function (receiver, state, kind, f) {
      if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
      if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
      return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
  };
  var __classPrivateFieldSet$5 = (undefined && undefined.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
      if (kind === "m") throw new TypeError("Private method is not writable");
      if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
      if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
      return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
  };
  var _AirWalletProvider_instances, _AirWalletProvider_providerMessageService, _AirWalletProvider_isWalletInitialized, _AirWalletProvider_getLoginResult, _AirWalletProvider_ensureWallet, _AirWalletProvider_eventListeners, _AirWalletProvider_currentChainId, _AirWalletProvider_fromAirErrorPayload, _AirWalletProvider_getAddressForCurrentChain, _AirWalletProvider_parseChainId;
  /**
   * Map our wire error to an EIP-1193 `ProviderRpcError`, keeping the code and
   * `data.air`. For a code this build doesn't know (a newer frontend), use the
   * sender's `errorCode`, which came from its own table.
   */
  function toProviderRpcError(air, senderRpcCode) {
      const rpc = ensureProviderRpcError({
          errorCode: isAirKitErrorCode(air.code)
              ? rpcCodeFor(air.code)
              : (senderRpcCode ?? rpcCodeFor("internal/unknown")),
          errorMessage: air.message,
      });
      rpc.data = { air };
      return rpc;
  }
  class AirWalletProvider {
      constructor({ ensureWallet, isWalletInitialized, getLoginResult, }) {
          _AirWalletProvider_instances.add(this);
          _AirWalletProvider_providerMessageService.set(this, void 0);
          _AirWalletProvider_isWalletInitialized.set(this, void 0);
          _AirWalletProvider_getLoginResult.set(this, void 0);
          _AirWalletProvider_ensureWallet.set(this, void 0);
          _AirWalletProvider_eventListeners.set(this, void 0);
          _AirWalletProvider_currentChainId.set(this, null);
          this.startEventMessageListening = async (walletIframe) => {
              await __classPrivateFieldGet$5(this, _AirWalletProvider_providerMessageService, "f").open(walletIframe);
              __classPrivateFieldGet$5(this, _AirWalletProvider_providerMessageService, "f").messages$
                  .pipe(filter((msg) => msg.type === AirWalletProviderMessageTypes.EVENT))
                  .subscribe((message) => {
                  if (message.payload.event === "chainChanged") {
                      const parsedChainId = __classPrivateFieldGet$5(this, _AirWalletProvider_instances, "m", _AirWalletProvider_parseChainId).call(this, message.payload.data);
                      if (parsedChainId !== null) {
                          __classPrivateFieldSet$5(this, _AirWalletProvider_currentChainId, parsedChainId, "f");
                      }
                  }
                  const { event, data } = message.payload;
                  (__classPrivateFieldGet$5(this, _AirWalletProvider_eventListeners, "f")[event] || []).forEach((listener) => {
                      try {
                          listener(data);
                      }
                      catch (error) {
                          log.warn(error);
                      }
                  });
              });
          };
          __classPrivateFieldSet$5(this, _AirWalletProvider_providerMessageService, ProviderMessageService.create(), "f");
          __classPrivateFieldSet$5(this, _AirWalletProvider_ensureWallet, ensureWallet, "f");
          __classPrivateFieldSet$5(this, _AirWalletProvider_eventListeners, {
              connect: [],
              disconnect: [],
              accountsChanged: [],
              chainChanged: [],
              message: [],
          }, "f");
          __classPrivateFieldSet$5(this, _AirWalletProvider_isWalletInitialized, isWalletInitialized, "f");
          __classPrivateFieldSet$5(this, _AirWalletProvider_getLoginResult, getLoginResult, "f");
      }
      async request(request) {
          // Check if the request is valid
          if (!request || typeof request !== "object" || Array.isArray(request)) {
              throw new InvalidRequestRpcError("Invalid request");
          }
          const { method, params } = request;
          // Check if the method is valid
          if (typeof method !== "string" || method.length === 0) {
              throw new MethodNotFoundRpcError("Invalid method");
          }
          // Check if the params are valid
          if (params !== undefined &&
              !Array.isArray(params) &&
              (typeof params !== "object" || params === null)) {
              throw new InvalidParamsRpcError("Invalid params");
          }
          const loginResult = __classPrivateFieldGet$5(this, _AirWalletProvider_getLoginResult, "f").call(this);
          if (!loginResult) {
              throw new UnauthorizedProviderError("User is not logged in");
          }
          // Early return optimization: return cached address from login result if wallet not yet initialized
          if ((method === "eth_accounts" || method === "eth_requestAccounts") &&
              !__classPrivateFieldGet$5(this, _AirWalletProvider_isWalletInitialized, "f").call(this)) {
              const address = __classPrivateFieldGet$5(this, _AirWalletProvider_instances, "m", _AirWalletProvider_getAddressForCurrentChain).call(this, loginResult);
              if (address) {
                  return [address];
              }
          }
          const skipWalletLoginMethods = ["eth_chainId"];
          try {
              if (skipWalletLoginMethods.includes(method)) {
                  await __classPrivateFieldGet$5(this, _AirWalletProvider_ensureWallet, "f").call(this, { skipWalletLogin: true });
              }
              else {
                  await __classPrivateFieldGet$5(this, _AirWalletProvider_ensureWallet, "f").call(this);
              }
          }
          catch (error) {
              throw __classPrivateFieldGet$5(this, _AirWalletProvider_instances, "m", _AirWalletProvider_fromAirErrorPayload).call(this, serializeError(error).error);
          }
          const requestId = randomId();
          const response = await __classPrivateFieldGet$5(this, _AirWalletProvider_providerMessageService, "f").sendWalletProviderRequest({
              requestId,
              ...request,
          });
          if (!response.success) {
              const { error, errorCode } = response.payload;
              throw error
                  ? __classPrivateFieldGet$5(this, _AirWalletProvider_instances, "m", _AirWalletProvider_fromAirErrorPayload).call(this, error, errorCode)
                  : ensureProviderRpcError(response.payload);
          }
          if (method === "eth_chainId") {
              const parsedChainId = __classPrivateFieldGet$5(this, _AirWalletProvider_instances, "m", _AirWalletProvider_parseChainId).call(this, response.payload.response);
              if (parsedChainId !== null) {
                  __classPrivateFieldSet$5(this, _AirWalletProvider_currentChainId, parsedChainId, "f");
              }
          }
          return response.payload.response;
      }
      on(eventName, listener) {
          __classPrivateFieldGet$5(this, _AirWalletProvider_eventListeners, "f")[eventName] = __classPrivateFieldGet$5(this, _AirWalletProvider_eventListeners, "f")[eventName] || [];
          __classPrivateFieldGet$5(this, _AirWalletProvider_eventListeners, "f")[eventName].push(listener);
      }
      removeListener(eventName, listener) {
          __classPrivateFieldGet$5(this, _AirWalletProvider_eventListeners, "f")[eventName] = __classPrivateFieldGet$5(this, _AirWalletProvider_eventListeners, "f")[eventName] || [];
          const index = __classPrivateFieldGet$5(this, _AirWalletProvider_eventListeners, "f")[eventName].indexOf(listener);
          if (index >= 0) {
              __classPrivateFieldGet$5(this, _AirWalletProvider_eventListeners, "f")[eventName].splice(index, 1);
          }
      }
      removeAllListeners() {
          __classPrivateFieldSet$5(this, _AirWalletProvider_eventListeners, {
              connect: [],
              disconnect: [],
              accountsChanged: [],
              chainChanged: [],
              message: [],
          }, "f");
      }
  }
  _AirWalletProvider_providerMessageService = new WeakMap(), _AirWalletProvider_isWalletInitialized = new WeakMap(), _AirWalletProvider_getLoginResult = new WeakMap(), _AirWalletProvider_ensureWallet = new WeakMap(), _AirWalletProvider_eventListeners = new WeakMap(), _AirWalletProvider_currentChainId = new WeakMap(), _AirWalletProvider_instances = new WeakSet(), _AirWalletProvider_fromAirErrorPayload = function _AirWalletProvider_fromAirErrorPayload(air, senderRpcCode) {
      return toProviderRpcError(air, senderRpcCode);
  }, _AirWalletProvider_getAddressForCurrentChain = function _AirWalletProvider_getAddressForCurrentChain(loginResult) {
      const currentChainId = __classPrivateFieldGet$5(this, _AirWalletProvider_currentChainId, "f");
      // If we have the new addresses array and current chainId, look up by chain
      if (loginResult.abstractAccountAddresses && currentChainId !== null) {
          const chainIdStr = String(currentChainId);
          const addressEntry = loginResult.abstractAccountAddresses.find((entry) => entry.chainIds.includes(chainIdStr));
          if (addressEntry) {
              return addressEntry.address;
          }
      }
      // Fallback to legacy single address (backward compatibility)
      return loginResult.abstractAccountAddress;
  }, _AirWalletProvider_parseChainId = function _AirWalletProvider_parseChainId(chainId) {
      if (typeof chainId === "number") {
          return Number.isFinite(chainId) ? chainId : null;
      }
      if (typeof chainId === "bigint") {
          return Number(chainId);
      }
      if (typeof chainId !== "string" || !chainId) {
          return null;
      }
      const parsed = chainId.startsWith("0x") ? parseInt(chainId, 16) : parseInt(chainId, 10);
      return Number.isNaN(parsed) ? null : parsed;
  };

  var __classPrivateFieldGet$4 = (undefined && undefined.__classPrivateFieldGet) || function (receiver, state, kind, f) {
      if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
      if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
      return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
  };
  var __classPrivateFieldSet$4 = (undefined && undefined.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
      if (kind === "m") throw new TypeError("Private method is not writable");
      if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
      if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
      return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
  };
  var _a$3, _AuthMessageService_instance;
  const ALLOWED_AUTH_MESSAGES = [
      AirAuthMessageTypes.INITIALIZATION_RESPONSE,
      AirAuthMessageTypes.LOGIN_RESPONSE,
      AirAuthMessageTypes.SETUP_WALLET_REQUEST,
      AirAuthMessageTypes.SETUP_RECOVERY_REQUEST,
      AirAuthMessageTypes.SETUP_CREDENTIAL_REQUEST,
      AirAuthMessageTypes.LOGOUT_RESPONSE,
      AirAuthMessageTypes.UPDATE_SESSION_CONFIG_RESPONSE,
      AirAuthMessageTypes.PARTNER_USER_INFO_RESPONSE,
      AirAuthMessageTypes.CROSS_PARTNER_TOKEN_RESPONSE,
      AirAuthMessageTypes.PARTNER_ACCESS_TOKEN_RESPONSE,
      AirAuthMessageTypes.IFRAME_VISIBILITY_REQUEST,
      AirAuthMessageTypes.START_RECOVERY_RESPONSE,
      AirAuthMessageTypes.EXPIRED_LOGOUT_REQUEST,
  ];
  class AuthMessageService extends MessageServiceBase {
      static create() {
          if (!__classPrivateFieldGet$4(this, _a$3, "f", _AuthMessageService_instance)) {
              __classPrivateFieldSet$4(this, _a$3, new _a$3("Embed Service: Auth Channel", ALLOWED_AUTH_MESSAGES), "f", _AuthMessageService_instance);
          }
          return __classPrivateFieldGet$4(this, _a$3, "f", _AuthMessageService_instance);
      }
      async open(authIframe) {
          const origin = new URL(authIframe.src).origin;
          const contentWindow = authIframe.contentWindow;
          invariant(contentWindow, "Auth iframe has no content window");
          await super._open({ window: contentWindow, origin });
      }
      async sendPartnerUserInfoRequest() {
          return this.request({
              type: AirAuthMessageTypes.PARTNER_USER_INFO_REQUEST,
              payload: { allowCache: false },
          }, AirAuthMessageTypes.PARTNER_USER_INFO_RESPONSE);
      }
      async sendUpdateSessionConfigRequest(payload) {
          return this.request({
              type: AirAuthMessageTypes.UPDATE_SESSION_CONFIG_REQUEST,
              payload: payload ?? {},
          }, AirAuthMessageTypes.UPDATE_SESSION_CONFIG_RESPONSE);
      }
      async sendLoginRequest(payload) {
          return this.request({
              type: AirAuthMessageTypes.LOGIN_REQUEST,
              payload: payload ?? {},
          }, AirAuthMessageTypes.LOGIN_RESPONSE);
      }
      async sendLoginPopupClosed(popupLoginId) {
          await this.sendMessage({
              type: AirAuthMessageTypes.LOGIN_POPUP_CLOSED,
              payload: { popupLoginId },
          });
      }
      onLoggedIn() {
          return this.waitForMessage((msg) => msg.type === AirAuthMessageTypes.LOGIN_RESPONSE && msg.payload?.success === true);
      }
      async logout() {
          return this.request({ type: AirAuthMessageTypes.LOGOUT_REQUEST }, AirAuthMessageTypes.LOGOUT_RESPONSE);
      }
      async sendInitializationRequest(payload) {
          return this.request({ type: AirAuthMessageTypes.INITIALIZATION_REQUEST, payload }, AirAuthMessageTypes.INITIALIZATION_RESPONSE);
      }
      async sendSetupWalletSuccessResponse() {
          await this.sendMessage({
              type: AirAuthMessageTypes.SETUP_WALLET_RESPONSE,
              payload: {
                  success: true,
              },
          });
      }
      async sendSetupWalletErrorResponse(error) {
          await this.sendMessage(this.createErrorResponseMessage(AirAuthMessageTypes.SETUP_WALLET_RESPONSE, error));
      }
      async sendSetupRecoverySuccessResponse() {
          await this.sendMessage({
              type: AirAuthMessageTypes.SETUP_RECOVERY_RESPONSE,
              payload: { success: true },
          });
      }
      async sendSetupRecoveryErrorResponse(error) {
          await this.sendMessage(this.createErrorResponseMessage(AirAuthMessageTypes.SETUP_RECOVERY_RESPONSE, error));
      }
      async sendSetupCredentialSuccessResponse() {
          await this.sendMessage({
              type: AirAuthMessageTypes.SETUP_CREDENTIAL_RESPONSE,
              payload: { success: true },
          });
      }
      async sendSetupCredentialErrorResponse(error) {
          await this.sendMessage(this.createErrorResponseMessage(AirAuthMessageTypes.SETUP_CREDENTIAL_RESPONSE, error));
      }
      async sendCrossPartnerTokenRequest(targetPartnerUrl) {
          return this.request({
              type: AirAuthMessageTypes.CROSS_PARTNER_TOKEN_REQUEST,
              payload: {
                  targetPartnerUrl,
              },
          }, AirAuthMessageTypes.CROSS_PARTNER_TOKEN_RESPONSE);
      }
      async sendPartnerAccessTokenRequest() {
          return this.request({ type: AirAuthMessageTypes.PARTNER_ACCESS_TOKEN_REQUEST }, AirAuthMessageTypes.PARTNER_ACCESS_TOKEN_RESPONSE);
      }
      async sendAccountRecoveryRequest(payload) {
          return this.request({
              type: AirAuthMessageTypes.START_RECOVERY_REQUEST,
              payload: payload ?? {},
          }, AirAuthMessageTypes.START_RECOVERY_RESPONSE);
      }
  }
  _a$3 = AuthMessageService;
  _AuthMessageService_instance = { value: void 0 };

  var __classPrivateFieldGet$3 = (undefined && undefined.__classPrivateFieldGet) || function (receiver, state, kind, f) {
      if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
      if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
      return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
  };
  var __classPrivateFieldSet$3 = (undefined && undefined.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
      if (kind === "m") throw new TypeError("Private method is not writable");
      if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
      if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
      return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
  };
  var _a$2, _CredentialMessageService_instance;
  const ALLOWED_CREDENTIAL_MESSAGES = [
      AirCredentialMessageTypes.INITIALIZATION_RESPONSE,
      AirCredentialMessageTypes.CREDENTIAL_IFRAME_VISIBILITY_REQUEST,
      AirCredentialMessageTypes.UPDATE_SESSION_CONFIG_RESPONSE,
      AirCredentialMessageTypes.LOGOUT_RESPONSE,
      AirCredentialMessageTypes.ISSUE_CREDENTIAL_RESPONSE,
      AirCredentialMessageTypes.VERIFY_CREDENTIAL_RESPONSE,
      AirCredentialMessageTypes.OID4VP_RESPONSE,
  ];
  class CredentialMessageService extends MessageServiceBase {
      static create() {
          if (!__classPrivateFieldGet$3(this, _a$2, "f", _CredentialMessageService_instance)) {
              __classPrivateFieldSet$3(this, _a$2, new _a$2("Embed Service: Credential Channel", ALLOWED_CREDENTIAL_MESSAGES), "f", _CredentialMessageService_instance);
          }
          return __classPrivateFieldGet$3(this, _a$2, "f", _CredentialMessageService_instance);
      }
      async open(iframeElement) {
          const contentWindow = iframeElement.contentWindow;
          invariant(contentWindow, "Credential iframe has no content window");
          await this._open({
              window: contentWindow,
              origin: new URL(iframeElement.src).origin,
          });
      }
      async sendInitializationRequest(payload) {
          return this.request({
              type: AirCredentialMessageTypes.INITIALIZATION_REQUEST,
              payload,
          }, AirCredentialMessageTypes.INITIALIZATION_RESPONSE);
      }
      async sendUpdateSessionConfigRequest(payload) {
          return this.request({
              type: AirCredentialMessageTypes.UPDATE_SESSION_CONFIG_REQUEST,
              payload: payload ?? {},
          }, AirCredentialMessageTypes.UPDATE_SESSION_CONFIG_RESPONSE);
      }
      async logout() {
          return this.request({
              type: AirCredentialMessageTypes.LOGOUT_REQUEST,
          }, AirCredentialMessageTypes.LOGOUT_RESPONSE);
      }
      async sendIssueCredentialRequest(payload) {
          return this.request({
              type: AirCredentialMessageTypes.ISSUE_CREDENTIAL_REQUEST,
              payload,
          }, AirCredentialMessageTypes.ISSUE_CREDENTIAL_RESPONSE);
      }
      async sendVerifyCredentialRequest(payload) {
          return this.request({
              type: AirCredentialMessageTypes.VERIFY_CREDENTIAL_REQUEST,
              payload,
          }, AirCredentialMessageTypes.VERIFY_CREDENTIAL_RESPONSE);
      }
      async sendOid4vpRequest(payload) {
          return this.request({
              type: AirCredentialMessageTypes.OID4VP_REQUEST,
              payload,
          }, AirCredentialMessageTypes.OID4VP_RESPONSE);
      }
      async close() {
          await super.close();
      }
  }
  _a$2 = CredentialMessageService;
  _CredentialMessageService_instance = { value: void 0 };

  class IframeController {
      getZIndex() {
          for (let i = 0; i < IFRAME_NAME_PREFIX_SET.length; i++) {
              const prefix = IFRAME_NAME_PREFIX_SET[i];
              if (this.iframeId.includes(prefix)) {
                  return IframeController.HIGHEST_Z_INDEX - i;
              }
          }
          return IframeController.HIGHEST_Z_INDEX - IFRAME_NAME_PREFIX_SET.length; // Lowest z-index if no match
      }
      constructor(iframePrefix, iframeUrl, state) {
          this._iframeElement = null;
          this.state = {
              ...IframeController.DEFAULT_STATE,
              ...state,
          };
          this.iframeUrl = iframeUrl;
          this.iframeId = `${iframePrefix}-${randomId()}`;
      }
      get iframeElement() {
          return this._iframeElement;
      }
      get isVisible() {
          return this.state.isVisible;
      }
      /**
       * `named`: also set `name` to the id, so a window this page opens can find
       * the frame through `opener.frames[name]`; never by index, which differs by device.
       */
      createIframe({ named = false } = {}) {
          if (this._iframeElement)
              return this._iframeElement;
          const iframe = document.createElement("iframe");
          iframe.id = this.iframeId;
          if (named)
              iframe.name = this.iframeId;
          iframe.allow = [
              "publickey-credentials-get *",
              "publickey-credentials-create *",
              "ch-ua-model",
              "ch-ua-platform-version",
              // Chrome 152+ still denies clipboard when the allowlist is omitted (`'src'`)
              // in this sandboxed cross-origin iframe — same `*` as publickey-credentials.
              "clipboard-read *",
              "clipboard-write *",
              "web-share",
          ].join("; ");
          iframe.src = this.iframeUrl;
          iframe.style.position = "fixed";
          iframe.style.zIndex = `${this.getZIndex()}`;
          iframe.style.border = "none";
          iframe.style.margin = "0";
          iframe.style.padding = "0";
          iframe.style.display = "none";
          iframe.style.colorScheme = "auto";
          iframe.setAttribute("sandbox", [
              "allow-scripts",
              "allow-same-origin",
              "allow-storage-access-by-user-activation",
              "allow-modals",
              "allow-popups",
              "allow-popups-to-escape-sandbox", // for google login
              "allow-forms", // for google login
              "allow-downloads", // for recovery export
              "allow-top-navigation-by-user-activation",
          ].join(" "));
          document.body.appendChild(iframe);
          this._iframeElement = iframe;
          return iframe;
      }
      setIframeVisibility(isVisible) {
          this.state.isVisible = isVisible;
      }
      updateIframeState() {
          if (!this.iframeElement)
              return;
          const style = {};
          style.display = this.state.isVisible ? "block" : "none";
          style.width = "100%";
          style.height = "100%";
          style.top = "0px";
          style.right = "0px";
          style.left = "0px";
          style.bottom = "0px";
          Object.assign(this.iframeElement.style, style);
      }
      focus() {
          try {
              this.iframeElement?.focus();
          }
          catch {
              // Some browsers reject cross-origin focus() outside a user gesture.
              // The first interaction inside the iframe will restore the correct
              // keyboard routing, so swallowing this is safe.
          }
      }
      destroy() {
          if (this.iframeElement) {
              this.iframeElement.remove();
              this._iframeElement = null;
          }
      }
      postMessage(message) {
          if (!this.iframeElement)
              return;
          const { origin } = new URL(this.iframeElement.src);
          const target = this.iframeElement.contentWindow;
          if (!target)
              return;
          target.postMessage(message, origin);
      }
  }
  IframeController.DEFAULT_STATE = {
      isVisible: false,
  };
  IframeController.HIGHEST_Z_INDEX = 2147483647;

  /** Fragment keys of the AIR sign-in popup's start page (`/sso/air-start`). None is a secret. */
  const AIR_POPUP_START_PARAMS = {
      /** Random id of this popup login, pending in the auth iframe. */
      loginId: "lid",
      /** `name` of the auth iframe, found through `opener.frames[name]`. */
      frame: "frame",
      /** The partner the popup signs in to. */
      partnerId: "pid",
  };
  /** The start page URL for one popup login: `startUrl` with its fragment keys set. */
  function airPopupStartUrl(startUrl, params) {
      const url = new URL(startUrl);
      url.hash = new URLSearchParams({
          [AIR_POPUP_START_PARAMS.loginId]: params.loginId,
          [AIR_POPUP_START_PARAMS.frame]: params.frame,
          [AIR_POPUP_START_PARAMS.partnerId]: params.partnerId,
      }).toString();
      return url.toString();
  }

  const CLOSED_POLL_MS = 500;
  /**
   * Opens the AIR sign-in popup and calls `onClosed` once it is closed. Synchronous
   * on purpose: a popup only opens inside the partner's click. Null when blocked.
   */
  function openLoginPopup(startUrl, target, onClosed) {
      const loginId = randomId();
      let popup;
      try {
          popup = window.open(airPopupStartUrl(startUrl, { loginId, ...target }), `air-login-${loginId}`, getWindowFeatures(425, 680));
      }
      catch {
          // Some embedded browsers throw instead of returning null.
          popup = null;
      }
      if (!popup)
          return null;
      const opened = popup;
      let closedStrikes = 0;
      const timer = setInterval(() => {
          // Two closed reads in a row, as `WindowController` does: a popup still
          // loading can briefly read closed.
          if (opened.closed !== true) {
              closedStrikes = 0;
              return;
          }
          if (++closedStrikes < 2)
              return;
          clearInterval(timer);
          onClosed(loginId);
      }, CLOSED_POLL_MS);
      return { loginId, window: opened, stopWatching: () => clearInterval(timer) };
  }

  /**
   * Drives a peer's initialization off its startup announcement.
   *
   * The announcement is a state signal, not a one-shot event. A peer replaced
   * mid-handshake — a reloaded iframe, a popup the browser blocked and reopened, a
   * crashed renderer — announces itself again, and the replacement needs its own
   * initialization request. Unsubscribing after the first announcement leaves both
   * sides waiting forever, since neither the request nor its response carries a
   * timeout.
   *
   * Listening stops once initialization settles, so a peer that reloads *after*
   * init is left alone rather than silently re-initialized behind our back.
   *
   * See docs/cross-frame-messaging.md.
   */
  function startInitHandshake(options) {
      const { name, subscribe, matches, requestInitialization } = options;
      let settle;
      const initialized = new Promise((resolve, reject) => {
          settle = { resolve, reject };
      });
      let drives = 0;
      let unsubscribe;
      function stopListening() {
          unsubscribe?.();
          unsubscribe = undefined;
      }
      function handleAnnouncement(ev) {
          if (!matches(ev.data))
              return;
          const drive = (drives += 1);
          if (drive > 1) {
              log.info(`[${name}] announced again, initializing the replacement`);
          }
          void requestInitialization().then((value) => {
              // A superseded drive addressed a peer that has since been replaced, and
              // responses aren't correlated to requests, so it can settle off the
              // replacement's response — handing back a value the live peer never
              // accepted (for popups, a `MessagePort` whose other end went to the
              // predecessor). Only the newest drive speaks for the peer.
              if (drive !== drives)
                  return;
              stopListening();
              settle.resolve(value);
          }, (err) => {
              if (drive !== drives) {
                  log.info(`[${name}] ignoring a superseded initialization failure`, err);
                  return;
              }
              stopListening();
              settle.reject(err);
          });
      }
      unsubscribe = subscribe(handleAnnouncement);
      return {
          initialized,
          dispose() {
              stopListening();
              // Disposing means the caller stopped awaiting, so don't let a drive that
              // is still in flight surface as an unhandled rejection. Anyone holding
              // `initialized` still receives it.
              void initialized.catch(() => undefined);
          },
      };
  }

  /**
   * Iframe flavour of {@link startInitHandshake}: the child announces itself with a
   * bare string over `window.postMessage`, and we trust it by origin plus the
   * frame's `contentWindow`.
   */
  function startIframeHandshake(options) {
      const { announcement, origin, getSource, requestInitialization } = options;
      return startInitHandshake({
          name: announcement,
          matches: (data) => data === announcement,
          subscribe: (handler) => {
              const listener = (ev) => {
                  if (ev.origin !== origin)
                      return;
                  // Every frontend shares one origin, so confirm the sender when we can.
                  // `contentWindow` keeps its identity across a same-origin reload, so a
                  // replaced document still matches. A nullish one means we cannot tell,
                  // and dropping the announcement would hang init, so the origin has to do.
                  const source = getSource();
                  if (source && ev.source !== source)
                      return;
                  handler(ev);
              };
              window.addEventListener("message", listener);
              return () => window.removeEventListener("message", listener);
          },
          requestInitialization,
      });
  }

  const deliveryError = (message, cause) => new AirKitError("credential/verify-failed", message, {
      ...(cause === undefined ? {} : { cause: ensureError(cause) }),
  });
  const isJsonObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
  const postOid4vpResponse = async ({ responseUri, response, }) => {
      let httpResponse;
      try {
          httpResponse = await fetch(responseUri, {
              method: "POST",
              credentials: "omit",
              redirect: "manual",
              headers: {
                  Accept: "application/json",
                  "Content-Type": "application/x-www-form-urlencoded",
              },
              body: new URLSearchParams({
                  vp_token: JSON.stringify(response.vp_token),
                  ...(response.id_token === undefined ? {} : { id_token: response.id_token }),
                  ...(response.state === undefined ? {} : { state: response.state }),
              }),
          });
      }
      catch (cause) {
          throw deliveryError("OID4VP direct_post request failed", cause);
      }
      if (httpResponse.status !== 200) {
          throw deliveryError("OID4VP direct_post endpoint must respond with status 200");
      }
      if (httpResponse.headers.get("Content-Type")?.split(";", 1)[0]?.trim().toLowerCase() !==
          "application/json") {
          throw deliveryError("OID4VP direct_post endpoint must respond with application/json");
      }
      let body;
      try {
          body = await httpResponse.json();
      }
      catch (cause) {
          throw deliveryError("OID4VP direct_post endpoint returned invalid JSON", cause);
      }
      if (!isJsonObject(body)) {
          throw deliveryError("OID4VP direct_post endpoint must return a JSON object");
      }
      if (body.redirect_uri === undefined)
          return {};
      if (typeof body.redirect_uri !== "string") {
          throw deliveryError("OID4VP direct_post redirect_uri must be an absolute URI");
      }
      try {
          new URL(body.redirect_uri);
      }
      catch (cause) {
          throw deliveryError("OID4VP direct_post redirect_uri must be an absolute URI", cause);
      }
      return { redirectUri: body.redirect_uri };
  };

  var __classPrivateFieldGet$2 = (undefined && undefined.__classPrivateFieldGet) || function (receiver, state, kind, f) {
      if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
      if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
      return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
  };
  var __classPrivateFieldSet$2 = (undefined && undefined.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
      if (kind === "m") throw new TypeError("Private method is not writable");
      if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
      if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
      return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
  };
  var _a$1, _RecoveryMessageService_instance;
  const ALLOWED_RECOVERY_MESSAGES = Object.values(AirRecoveryMessageTypes);
  class RecoveryMessageService extends MessageServiceBase {
      static create() {
          if (!__classPrivateFieldGet$2(this, _a$1, "f", _RecoveryMessageService_instance)) {
              __classPrivateFieldSet$2(this, _a$1, new _a$1("Recovery Service", ALLOWED_RECOVERY_MESSAGES), "f", _RecoveryMessageService_instance);
          }
          return __classPrivateFieldGet$2(this, _a$1, "f", _RecoveryMessageService_instance);
      }
      async sendInitializationRequest(payload) {
          return this.request({
              type: AirRecoveryMessageTypes.INITIALIZATION_REQUEST,
              payload,
          }, AirRecoveryMessageTypes.INITIALIZATION_RESPONSE);
      }
      async onInitialized() {
          return this.waitForMessage(AirRecoveryMessageTypes.RECOVERY_INITIALIZED);
      }
      async sendUpdateSessionConfigRequest(payload) {
          return this.request({
              type: AirRecoveryMessageTypes.UPDATE_SESSION_CONFIG_REQUEST,
              payload: payload ?? {},
          }, AirRecoveryMessageTypes.UPDATE_SESSION_CONFIG_RESPONSE);
      }
      async logout() {
          return this.request({ type: AirRecoveryMessageTypes.LOGOUT_REQUEST }, AirRecoveryMessageTypes.LOGOUT_RESPONSE);
      }
      async sendGetAgentKeysRequest() {
          return this.request({
              type: AirRecoveryMessageTypes.GET_AGENT_KEYS_REQUEST,
          }, AirRecoveryMessageTypes.GET_AGENT_KEYS_RESPONSE);
      }
      async sendRegisterAgentKeyRequest(payload) {
          return this.request({
              type: AirRecoveryMessageTypes.REGISTER_AGENT_KEY_REQUEST,
              payload,
          }, AirRecoveryMessageTypes.REGISTER_AGENT_KEY_RESPONSE);
      }
      async sendRemoveAgentKeyRequest(payload) {
          return this.request({
              type: AirRecoveryMessageTypes.REMOVE_AGENT_KEY_REQUEST,
              payload,
          }, AirRecoveryMessageTypes.REMOVE_AGENT_KEY_RESPONSE);
      }
      async open(element) {
          const contentWindow = element.contentWindow;
          invariant(contentWindow, "Recovery iframe has no content window");
          await this._open({ window: contentWindow, origin: new URL(element.src).origin });
      }
      async close() {
          await super.close();
      }
  }
  _a$1 = RecoveryMessageService;
  _RecoveryMessageService_instance = { value: void 0 };

  var __classPrivateFieldGet$1 = (undefined && undefined.__classPrivateFieldGet) || function (receiver, state, kind, f) {
      if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
      if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
      return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
  };
  var __classPrivateFieldSet$1 = (undefined && undefined.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
      if (kind === "m") throw new TypeError("Private method is not writable");
      if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
      if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
      return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
  };
  var _a, _WalletMessageService_instance;
  const ALLOWED_WALLET_MESSAGES = [
      AirWalletMessageTypes.INITIALIZATION_RESPONSE,
      AirWalletMessageTypes.WALLET_INITIALIZED,
      AirWalletMessageTypes.UPDATE_SESSION_CONFIG_RESPONSE,
      AirWalletMessageTypes.WALLET_LOGIN_RESPONSE,
      AirWalletMessageTypes.SETUP_OR_UPDATE_MFA_RESPONSE,
      AirWalletMessageTypes.SHOW_SWAP_UI_RESPONSE,
      AirWalletMessageTypes.SHOW_ON_RAMP_UI_RESPONSE,
      AirWalletMessageTypes.SHOW_TRANSFER_UI_RESPONSE,
      AirWalletMessageTypes.SHOW_RECEIVE_UI_RESPONSE,
      AirWalletMessageTypes.CLAIM_ID_RESPONSE,
      AirWalletMessageTypes.IS_SMART_ACCOUNT_DEPLOYED_RESPONSE,
      AirWalletMessageTypes.DEPLOY_SMART_ACCOUNT_RESPONSE,
      AirWalletMessageTypes.WALLET_IFRAME_VISIBILITY_REQUEST,
      AirWalletMessageTypes.LOGOUT_RESPONSE,
      AirWindowMessageTypes.OPEN_WINDOW_REQUEST,
      AirWindowMessageTypes.OPEN_WINDOW_RETRY_RESPONSE,
  ];
  class WalletMessageService extends MessageServiceBase {
      static create() {
          if (!__classPrivateFieldGet$1(this, _a, "f", _WalletMessageService_instance)) {
              __classPrivateFieldSet$1(this, _a, new _a("Embed Service: Wallet Channel", ALLOWED_WALLET_MESSAGES), "f", _WalletMessageService_instance);
          }
          return __classPrivateFieldGet$1(this, _a, "f", _WalletMessageService_instance);
      }
      async open(walletIframe) {
          const origin = new URL(walletIframe.src).origin;
          const contentWindow = walletIframe.contentWindow;
          invariant(contentWindow, "Wallet iframe has no content window");
          await super._open({ window: contentWindow, origin });
      }
      async sendDeploySmartAccountRequest() {
          return this.request({
              type: AirWalletMessageTypes.DEPLOY_SMART_ACCOUNT_REQUEST,
          }, AirWalletMessageTypes.DEPLOY_SMART_ACCOUNT_RESPONSE);
      }
      async sendIsSmartAccountDeployedRequest() {
          return this.request({
              type: AirWalletMessageTypes.IS_SMART_ACCOUNT_DEPLOYED_REQUEST,
          }, AirWalletMessageTypes.IS_SMART_ACCOUNT_DEPLOYED_RESPONSE);
      }
      async logout() {
          return this.request({ type: AirWalletMessageTypes.LOGOUT_REQUEST }, AirWalletMessageTypes.LOGOUT_RESPONSE);
      }
      async sendInitializationRequest(payload) {
          return this.request({ type: AirWalletMessageTypes.INITIALIZATION_REQUEST, payload }, AirWalletMessageTypes.INITIALIZATION_RESPONSE);
      }
      onInitialized() {
          return this.waitForMessage(AirWalletMessageTypes.WALLET_INITIALIZED);
      }
      async sendUpdateSessionConfigRequest(payload) {
          return this.request({
              type: AirWalletMessageTypes.UPDATE_SESSION_CONFIG_REQUEST,
              payload: payload ?? {},
          }, AirWalletMessageTypes.UPDATE_SESSION_CONFIG_RESPONSE);
      }
      async sendLoginRequest() {
          return this.request({
              type: AirWalletMessageTypes.WALLET_LOGIN_REQUEST,
          }, AirWalletMessageTypes.WALLET_LOGIN_RESPONSE);
      }
      async sendSetupMfaRequest() {
          return this.request({
              type: AirWalletMessageTypes.SETUP_OR_UPDATE_MFA_REQUEST,
          }, AirWalletMessageTypes.SETUP_OR_UPDATE_MFA_RESPONSE);
      }
      async sendOpenWindowSuccessResponse(windowId, port) {
          await this.sendMessage({
              type: AirWindowMessageTypes.OPEN_WINDOW_RESPONSE,
              payload: {
                  success: true,
                  windowId,
              },
          }, [port]);
      }
      async sendOpenWindowErrorResponse(windowId, error) {
          const errorResponse = this.createErrorResponseMessage(AirWindowMessageTypes.OPEN_WINDOW_RESPONSE, error);
          await this.sendMessage({
              ...errorResponse,
              payload: { ...errorResponse.payload, windowId },
          });
      }
      async sendOpenWindowRetryRequest(windowId) {
          return this.request({
              type: AirWindowMessageTypes.OPEN_WINDOW_RETRY_REQUEST,
              payload: { windowId },
          }, (msg) => msg.type === AirWindowMessageTypes.OPEN_WINDOW_RETRY_RESPONSE &&
              msg.payload.windowId === windowId);
      }
      async sendWindowClosed(windowId) {
          await this.sendMessage({
              type: AirWindowMessageTypes.WINDOW_CLOSED,
              payload: {
                  windowId,
              },
          });
      }
      async sendClaimIdRequest(payload) {
          return this.request({ type: AirWalletMessageTypes.CLAIM_ID_REQUEST, payload }, AirWalletMessageTypes.CLAIM_ID_RESPONSE);
      }
      async sendShowSwapUIRequest(payload) {
          return this.request({
              type: AirWalletMessageTypes.SHOW_SWAP_UI_REQUEST,
              payload: {
                  initialFromToken: payload?.initialFromToken,
                  fallbackFromToken: payload?.fallbackFromToken,
                  initialToToken: payload?.initialToToken,
                  defaultSlippage: payload?.defaultSlippage?.toString(), // TODO refactor to all be numbers
              },
          }, AirWalletMessageTypes.SHOW_SWAP_UI_RESPONSE);
      }
      async sendShowOnRampUIRequest(payload) {
          return this.request({
              type: AirWalletMessageTypes.SHOW_ON_RAMP_UI_REQUEST,
              payload,
          }, AirWalletMessageTypes.SHOW_ON_RAMP_UI_RESPONSE);
      }
      async sendShowTransferUIRequest(payload) {
          return this.request({
              type: AirWalletMessageTypes.SHOW_TRANSFER_UI_REQUEST,
              payload: {
                  tokenSymbol: payload?.tokenSymbol,
                  chainId: payload?.chainId,
                  recipientAddress: payload?.recipientAddress,
                  amount: payload?.amount,
              },
          }, AirWalletMessageTypes.SHOW_TRANSFER_UI_RESPONSE);
      }
      async sendShowReceiveUIRequest() {
          return this.request({
              type: AirWalletMessageTypes.SHOW_RECEIVE_UI_REQUEST,
          }, AirWalletMessageTypes.SHOW_RECEIVE_UI_RESPONSE);
      }
  }
  _a = WalletMessageService;
  _WalletMessageService_instance = { value: void 0 };

  const getWindowRetryReason = (hadActivation) => {
      if (hadActivation === undefined)
          return "unknown";
      return hadActivation ? "blocked" : "needs_click";
  };
  class WindowController {
      get messages$() {
          return this._messages$.asObservable();
      }
      constructor(windowId, windowUrl) {
          this._windowInstance = null;
          this._messageHandler = null;
          this._messages$ = new Subject();
          this.windowId = windowId;
          this.windowUrl = windowUrl;
          this.windowOrigin = new URL(windowUrl).origin;
          this._messageHandler = (ev) => {
              if (!ev.data || !(ev.data instanceof Object) || !this.isFromManagedWindow(ev)) {
                  return;
              }
              this._messages$.next(ev);
          };
          window.addEventListener("message", this._messageHandler);
      }
      get windowInstance() {
          return this._windowInstance;
      }
      async openWindow(onRetry) {
          let attempt = this.tryOpenWindow();
          if (attempt.instance === null) {
              await onRetry(attempt.reason);
              attempt = this.tryOpenWindow();
              if (attempt.instance === null) {
                  throw new AirKitError("window/blocked");
              }
          }
          const windowInstance = attempt.instance;
          const pendingWindowOpenCheck = new Promise((resolve, reject) => {
              setTimeout(() => {
                  // Check the live reference: a handshake message under slow automation can
                  // rebind it to the real window, while the proxy captured at open time may
                  // read stale/closed and trigger a spurious reopen mid-handshake.
                  if (this.isWindowOpen(this._windowInstance)) {
                      // only now are we scheduling the close event check since we're sure the window is open
                      this.scheduleWindowClosedChecks();
                      resolve("opened");
                  }
                  else {
                      // Closed within a second: nobody closes it that fast, so a blocker or an
                      // in-app browser shut it, even though `window.open` returned a window.
                      onRetry("blocked")
                          .then(() => {
                          const reopened = this.tryOpenWindow().instance;
                          if (reopened) {
                              this._windowInstance = reopened;
                              reopened.focus();
                              this.scheduleWindowClosedChecks();
                              resolve("retry");
                          }
                          else {
                              reject(new AirKitError("window/blocked"));
                          }
                      })
                          .catch(reject);
                  }
              }, 1000);
          });
          this._windowInstance = windowInstance;
          windowInstance.focus();
          return { pendingWindowOpenCheck };
      }
      postMessage(message, transfer) {
          if (!this._windowInstance)
              return;
          this._windowInstance.postMessage(message, this.windowOrigin, transfer);
      }
      onMessage(callback) {
          const listener = (ev) => {
              if (!this.isFromManagedWindow(ev))
                  return;
              callback(ev);
          };
          window.addEventListener("message", listener);
          const close = () => window.removeEventListener("message", listener);
          this.onClose(close);
          return {
              close,
          };
      }
      cleanup() {
          if (this._windowInstance && !this._windowInstance.closed) {
              this._windowInstance.close();
          }
          this._windowInstance = null;
          if (this._messageHandler) {
              window.removeEventListener("message", this._messageHandler);
              this._messageHandler = null;
          }
          if (this._messages$ && !this._messages$.closed) {
              this._messages$.complete();
          }
      }
      onClose(callback) {
          return this._messages$.subscribe({
              complete: callback,
          });
      }
      // Accept by origin + the windowId echoed in the message data (the unguessable
      // name we assigned), rather than WindowProxy identity. ev.source identity
      // churns under slow loads / automation reopen and its `.name` is often
      // unreadable across processes, so the bootstrap handshake echoes the windowId.
      // Messages without a windowId fall back to source identity.
      isFromManagedWindow(ev) {
          if (ev.origin !== this.windowOrigin || !ev.source)
              return false;
          const data = ev.data;
          const windowIdMatches = !!data && typeof data === "object" && data.windowId === this.windowId;
          if (!windowIdMatches && ev.source !== this._windowInstance)
              return false;
          // Re-bind to the verified live source so postMessage targets it; the proxy
          // captured at open time can go stale under automation.
          if (windowIdMatches && ev.source !== this._windowInstance) {
              this._windowInstance = ev.source;
          }
          return true;
      }
      isWindowOpen(windowInstance) {
          // Only an explicitly-closed/missing window is not-open: a still-loading
          // popup can report `closed === undefined` under automation, and treating
          // that as closed triggers a reopen that breaks the handshake.
          return !!windowInstance && windowInstance.closed !== true;
      }
      tryOpenWindow() {
          // Read before opening: a successful `window.open` consumes the activation.
          const hadActivation = navigator.userActivation?.isActive;
          const windowInstance = window.open(this.windowUrl, this.windowId, getWindowFeatures(425, 680));
          if (this.isWindowOpen(windowInstance)) {
              return { instance: windowInstance };
          }
          return { instance: null, reason: getWindowRetryReason(hadActivation) };
      }
      scheduleWindowClosedChecks() {
          let closedStrikes = 0;
          const checkWindow = setInterval(() => {
              const instance = this._windowInstance;
              // Two consecutive closed reads: a slow-loading popup can briefly report
              // closed before its document commits under automation.
              if (!instance || instance.closed) {
                  if (++closedStrikes < 2)
                      return;
                  clearInterval(checkWindow);
                  this.cleanup();
              }
              else {
                  closedStrikes = 0;
              }
          }, 500);
      }
  }

  class WindowService {
      constructor() {
          this.windowControllers = new Map();
      }
      static get instance() {
          return this._instance || (this._instance = new this());
      }
      /**
       * One initialization round-trip: hand the popup a fresh `MessagePort` and wait
       * for it to accept. A re-drive mints a new channel, so the port the handshake
       * settles with is always the one the popup actually took.
       */
      async sendWindowInitializationRequest(windowController, payload) {
          const channel = new MessageChannel();
          const response = waitForMatch(windowController.messages$, (event) => event.data.type ===
              AirWalletMessageTypes.INITIALIZATION_RESPONSE, () => new AirKitError("window/closed", "Window closed before initialization completed"));
          windowController.postMessage({ type: AirWalletMessageTypes.INITIALIZATION_REQUEST, payload }, [
              channel.port1,
          ]);
          const { payload: result } = (await response) // reason: messages$ is untyped; match already selected INITIALIZATION_RESPONSE
              .data;
          assertSuccess(result);
          return channel.port2;
      }
      async openAndInitializeWalletServiceWindow({ url, windowId, sessionId, partnerId, enableLogging, onRetry, sdkVersion, enableAutomation, }) {
          invariant(!this.windowControllers.has(windowId), "Window controller already exists");
          const windowController = new WindowController(windowId, url);
          const startHandshake = () => startInitHandshake({
              name: `wallet window ${windowId}`,
              matches: isAirServiceStartedMessage,
              subscribe: (handler) => windowController.onMessage(handler).close,
              requestInitialization: () => this.sendWindowInitializationRequest(windowController, {
                  sessionId,
                  partnerId,
                  enableLogging,
                  sdkVersion,
                  enableAutomation,
              }),
          });
          // Started before the window opens so no announcement can be missed.
          let handshake = startHandshake();
          try {
              const { pendingWindowOpenCheck } = await windowController.openWindow(onRetry);
              windowController.onClose(() => {
                  this.removeWindowController(windowId);
              });
              this.windowControllers.set(windowId, windowController);
              if ((await pendingWindowOpenCheck) === "retry") {
                  // The popup was blocked or closed and had to be reopened, so anything the
                  // previous one initialized went with it — including its `MessagePort`.
                  handshake.dispose();
                  handshake = startHandshake();
              }
              return { windowController, port: await handshake.initialized };
          }
          catch (error) {
              handshake.dispose();
              throw error;
          }
      }
      getWindowController(windowId) {
          return this.windowControllers.get(windowId);
      }
      removeWindowController(windowId) {
          this.windowControllers.delete(windowId);
      }
  }
  var WindowService$1 = WindowService.instance;

  var __classPrivateFieldSet = (undefined && undefined.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
      if (kind === "m") throw new TypeError("Private method is not writable");
      if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
      if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
      return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
  };
  var __classPrivateFieldGet = (undefined && undefined.__classPrivateFieldGet) || function (receiver, state, kind, f) {
      if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
      if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
      return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
  };
  var _AirService_instances, _AirService_loginResult, _AirService_buildEnv, _AirService_enableLogging, _AirService_partnerId, _AirService_sessionId, _AirService_sessionConfig, _AirService_authMessagingService, _AirService_authIframeController, _AirService_isAuthInitialized, _AirService_popupLogin, _AirService_pendingPopupLogin, _AirService_airEventListener, _AirService_walletMessagingService, _AirService_walletIframeController, _AirService_walletInitialization, _AirService_walletLoggedInResult, _AirService_airWalletProvider, _AirService_recoveryInitialization, _AirService_recoveryMessagingService, _AirService_recoveryIframeController, _AirService_credentialsInitialization, _AirService_credentialMessagingService, _AirService_credentialIframeController, _AirService_credentialNetwork, _AirService_requestLogin, _AirService_openLoginPopup, _AirService_stripGoogleRedirectParamsFromUrl, _AirService_assertInitialized, _AirService_assertLoggedIn, _AirService_getBuildEnv, _AirService_ensureCredential, _AirService_initializeCredentials, _AirService_subscribeToCredentialEvents, _AirService_cleanUpCredential, _AirService_ensureWallet, _AirService_initializeWallet, _AirService_subscribeToWalletEvents, _AirService_triggerEventListeners, _AirService_triggerAirAuthInitialized, _AirService_triggerAirAuthLoggedIn, _AirService_triggerAirAuthLoggedOut, _AirService_triggerWalletInitialized, _AirService_assignAndTriggerLoginResult, _AirService_createWalletInitializedResult, _AirService_cleanUpAuth, _AirService_cleanUpWallet, _AirService_ensureRecovery, _AirService_initializeRecovery, _AirService_subscribeToRecoveryEvents, _AirService_cleanUpRecovery, _AirService_refocusTopmostVisibleIframe;
  const airKitVersion = airkitPackage.version;
  class AirService {
      constructor({ partnerId }) {
          _AirService_instances.add(this);
          _AirService_loginResult.set(this, void 0);
          _AirService_buildEnv.set(this, void 0);
          _AirService_enableLogging.set(this, false);
          _AirService_partnerId.set(this, void 0);
          _AirService_sessionId.set(this, void 0);
          _AirService_sessionConfig.set(this, void 0);
          //#modalZIndex: number; TODO implement z index overwrite
          _AirService_authMessagingService.set(this, void 0);
          _AirService_authIframeController.set(this, void 0);
          _AirService_isAuthInitialized.set(this, false);
          /** The AIR sign-in popup the auth iframe offered at init; absent when it offers none. */
          _AirService_popupLogin.set(this, void 0);
          _AirService_pendingPopupLogin.set(this, void 0);
          _AirService_airEventListener.set(this, []);
          _AirService_walletMessagingService.set(this, void 0);
          _AirService_walletIframeController.set(this, void 0);
          _AirService_walletInitialization.set(this, void 0);
          _AirService_walletLoggedInResult.set(this, void 0);
          _AirService_airWalletProvider.set(this, void 0);
          _AirService_recoveryInitialization.set(this, void 0);
          _AirService_recoveryMessagingService.set(this, void 0);
          _AirService_recoveryIframeController.set(this, void 0);
          _AirService_credentialsInitialization.set(this, void 0);
          _AirService_credentialMessagingService.set(this, void 0);
          _AirService_credentialIframeController.set(this, void 0);
          _AirService_credentialNetwork.set(this, void 0);
          // Config path is `@IsUUID()`; a pasted leading or trailing space is a 400.
          __classPrivateFieldSet(this, _AirService_partnerId, partnerId.trim(), "f");
          __classPrivateFieldSet(this, _AirService_authMessagingService, AuthMessageService.create(), "f");
          __classPrivateFieldSet(this, _AirService_walletMessagingService, WalletMessageService.create(), "f");
          __classPrivateFieldSet(this, _AirService_recoveryMessagingService, RecoveryMessageService.create(), "f");
          __classPrivateFieldSet(this, _AirService_credentialMessagingService, CredentialMessageService.create(), "f");
          __classPrivateFieldSet(this, _AirService_airWalletProvider, new AirWalletProvider({
              isWalletInitialized: () => this.isWalletInitialized,
              ensureWallet: __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureWallet).bind(this),
              getLoginResult: () => __classPrivateFieldGet(this, _AirService_loginResult, "f"),
          }), "f");
          FONT_CDNS.forEach((cdn) => addResourceHints(cdn, { prefetch: false }));
      }
      get buildEnv() {
          return __classPrivateFieldGet(this, _AirService_buildEnv, "f");
      }
      get isInitialized() {
          return __classPrivateFieldGet(this, _AirService_isAuthInitialized, "f");
      }
      get isLoggedIn() {
          return !!__classPrivateFieldGet(this, _AirService_loginResult, "f");
      }
      get loginResult() {
          return __classPrivateFieldGet(this, _AirService_loginResult, "f");
      }
      get isWalletInitialized() {
          return !!__classPrivateFieldGet(this, _AirService_walletLoggedInResult, "f");
      }
      get provider() {
          const provider = __classPrivateFieldGet(this, _AirService_airWalletProvider, "f");
          return {
              request: provider.request.bind(provider),
              on: provider.on.bind(provider),
              removeListener: provider.removeListener.bind(provider),
          };
      }
      shouldEnableAutomation() {
          return localStorage.getItem("automation") === "true" && __classPrivateFieldGet(this, _AirService_buildEnv, "f") !== BUILD_ENV.PRODUCTION;
      }
      async init(config) {
          const { buildEnv = BUILD_ENV.PRODUCTION, enableLogging = false, skipRehydration = false, sessionConfig = undefined, preloadWallet = false, preloadCredential = false, credentialNetwork, } = config;
          if (!__classPrivateFieldGet(this, _AirService_partnerId, "f"))
              throw new AirKitError("config/invalid", "Partner ID is required to initialize the service");
          if (__classPrivateFieldGet(this, _AirService_isAuthInitialized, "f"))
              return __classPrivateFieldGet(this, _AirService_loginResult, "f") ?? null;
          __classPrivateFieldSet(this, _AirService_credentialNetwork, buildEnv === BUILD_ENV.PRODUCTION ? credentialNetwork : undefined, "f");
          configureLogLevel(buildEnv, enableLogging);
          const { authUrl, walletUrl, credentialUrl } = getAirUrls(buildEnv, __classPrivateFieldGet(this, _AirService_credentialNetwork, "f"));
          addResourceHints(authUrl);
          if (preloadWallet) {
              addResourceHints(walletUrl);
          }
          if (preloadCredential) {
              addResourceHints(credentialUrl);
          }
          __classPrivateFieldSet(this, _AirService_buildEnv, buildEnv, "f");
          __classPrivateFieldSet(this, _AirService_enableLogging, enableLogging, "f");
          __classPrivateFieldSet(this, _AirService_sessionConfig, sessionConfig, "f");
          __classPrivateFieldSet(this, _AirService_sessionId, randomId(), "f");
          const authIframeOrigin = new URL(authUrl).origin;
          // Capture before strip: the auth iframe needs the handoff code from the
          // fragment. Strip immediately after so a refresh cannot replay a consumed
          // one-time code (waiting until init completes left the hash in the address bar
          // for too long). Captured once, so every re-drive of the handshake carries the
          // same code — re-reading it here would hand the second attempt a URL this one
          // already stripped.
          const partnerDAppUrl = window.location.href;
          __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_stripGoogleRedirectParamsFromUrl).call(this);
          // Installed before the iframe exists so no announcement can be missed.
          const handshake = startIframeHandshake({
              announcement: AirAuthMessageTypes.AUTH_SETUP_COMPLETED,
              origin: authIframeOrigin,
              getSource: () => __classPrivateFieldGet(this, _AirService_authIframeController, "f")?.iframeElement?.contentWindow,
              requestInitialization: async () => {
                  const { payload } = await __classPrivateFieldGet(this, _AirService_authMessagingService, "f").sendInitializationRequest({
                      sessionId: __classPrivateFieldGet(this, _AirService_sessionId, "f"),
                      partnerId: __classPrivateFieldGet(this, _AirService_partnerId, "f"),
                      skipRehydration,
                      partnerDAppUrl,
                      sdkVersion: airKitVersion,
                      enableLogging: __classPrivateFieldGet(this, _AirService_enableLogging, "f"),
                      enableAutomation: this.shouldEnableAutomation(),
                      sessionConfig,
                  });
                  assertSuccess(payload);
                  return payload;
              },
          });
          __classPrivateFieldSet(this, _AirService_authIframeController, new IframeController("air-auth", authUrl), "f");
          try {
              const authIframe = __classPrivateFieldGet(this, _AirService_authIframeController, "f").createIframe({ named: true });
              log.info(authUrl, "url loaded");
              await __classPrivateFieldGet(this, _AirService_authMessagingService, "f").open(authIframe);
              __classPrivateFieldGet(this, _AirService_authMessagingService, "f").messages$.subscribe(async (msg) => {
                  switch (msg.type) {
                      case AirAuthMessageTypes.IFRAME_VISIBILITY_REQUEST: {
                          __classPrivateFieldGet(this, _AirService_authIframeController, "f")?.setIframeVisibility(msg.payload.visible);
                          __classPrivateFieldGet(this, _AirService_authIframeController, "f")?.updateIframeState();
                          __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_refocusTopmostVisibleIframe).call(this);
                          break;
                      }
                      case AirAuthMessageTypes.SETUP_WALLET_REQUEST: {
                          try {
                              await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureWallet).call(this, { skipWalletLogin: true });
                              await __classPrivateFieldGet(this, _AirService_authMessagingService, "f").sendSetupWalletSuccessResponse();
                          }
                          catch (err) {
                              const error = ensureError(err);
                              await __classPrivateFieldGet(this, _AirService_authMessagingService, "f").sendSetupWalletErrorResponse(error);
                          }
                          break;
                      }
                      case AirAuthMessageTypes.SETUP_RECOVERY_REQUEST: {
                          try {
                              await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureRecovery).call(this);
                              await __classPrivateFieldGet(this, _AirService_authMessagingService, "f").sendSetupRecoverySuccessResponse();
                          }
                          catch (err) {
                              const error = ensureError(err);
                              await __classPrivateFieldGet(this, _AirService_authMessagingService, "f").sendSetupRecoveryErrorResponse(error);
                          }
                          break;
                      }
                      case AirAuthMessageTypes.SETUP_CREDENTIAL_REQUEST: {
                          try {
                              await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureCredential).call(this);
                              await __classPrivateFieldGet(this, _AirService_authMessagingService, "f").sendSetupCredentialSuccessResponse();
                          }
                          catch (err) {
                              const error = ensureError(err);
                              await __classPrivateFieldGet(this, _AirService_authMessagingService, "f").sendSetupCredentialErrorResponse(error);
                          }
                          break;
                      }
                      case AirAuthMessageTypes.EXPIRED_LOGOUT_REQUEST: {
                          await this.logout();
                          break;
                      }
                      case AirAuthMessageTypes.LOGIN_RESPONSE: {
                          if (msg.payload.success === true) {
                              __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_assignAndTriggerLoginResult).call(this, msg.payload);
                          }
                          break;
                      }
                      case AirAuthMessageTypes.LOGOUT_RESPONSE: {
                          const wasLoggedIn = !!__classPrivateFieldGet(this, _AirService_loginResult, "f");
                          __classPrivateFieldSet(this, _AirService_loginResult, undefined, "f");
                          if (wasLoggedIn)
                              __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_triggerAirAuthLoggedOut).call(this);
                          break;
                      }
                  }
              });
              const result = await handshake.initialized;
              __classPrivateFieldSet(this, _AirService_isAuthInitialized, true, "f");
              __classPrivateFieldSet(this, _AirService_popupLogin, result.popupLogin, "f");
              // Backstop: if something re-wrote the hash during init, or the early strip
              // was skipped, clear it once the flow has settled.
              __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_stripGoogleRedirectParamsFromUrl).call(this);
              __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_triggerAirAuthInitialized).call(this, { rehydrated: result.rehydrated });
              if (result.preloadWallet || preloadWallet)
                  void this.preloadWallet();
              if (preloadCredential)
                  void this.preloadCredential();
              // rehydrated auth session
              if (result.rehydrated) {
                  return __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_assignAndTriggerLoginResult).call(this, result);
              }
          }
          catch (error) {
              log.debug("Error initializing auth service", error);
              handshake.dispose();
              await this.cleanUp();
              throw ensureAirKitError(error);
          }
          return null;
      }
      async login(options) {
          __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_assertInitialized).call(this);
          if (__classPrivateFieldGet(this, _AirService_loginResult, "f"))
              return __classPrivateFieldGet(this, _AirService_loginResult, "f");
          // Nothing is awaited before the popup opens: it needs the partner's click.
          const pending = __classPrivateFieldGet(this, _AirService_pendingPopupLogin, "f");
          if (pending) {
              if (!pending.popup.window.closed) {
                  pending.popup.window.focus();
                  return pending.result;
              }
              // Closed, so the pending login is about to end as cancelled; this call
              // asks again rather than end with it. Outside the click by then, its
              // popup may be blocked, and the iframe's modal takes over.
              return pending.result.catch((error) => {
                  if (isAirKitError(error) && error.code === "auth/user-cancelled")
                      return this.login(options);
                  throw error;
              });
          }
          const popup = options?.authToken ? null : __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_openLoginPopup).call(this);
          const result = __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_requestLogin).call(this, {
              partnerLoginToken: options?.authToken,
              loginModalDismissible: options?.loginModalDismissible,
              popupLoginId: popup?.loginId,
          });
          if (!popup)
              return result;
          const entry = { popup, result };
          __classPrivateFieldSet(this, _AirService_pendingPopupLogin, entry, "f");
          try {
              return await result;
          }
          finally {
              popup.stopWatching();
              if (__classPrivateFieldGet(this, _AirService_pendingPopupLogin, "f") === entry)
                  __classPrivateFieldSet(this, _AirService_pendingPopupLogin, undefined, "f");
          }
      }
      /**
       * @experimental This method is experimental and will change in the future.
       */
      async deploySmartAccount() {
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureWallet).call(this);
          log.info("deploySmartAccount");
          const { payload } = await __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").sendDeploySmartAccountRequest();
          assertSuccess(payload);
          return { txHash: payload.txHash };
      }
      /**
       * @experimental This method is experimental and will change in the future.
       */
      async isSmartAccountDeployed() {
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureWallet).call(this);
          const { payload } = await __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").sendIsSmartAccountDeployedRequest();
          assertSuccess(payload);
          return payload.isDeployed;
      }
      getProvider() {
          return this.provider;
      }
      async preloadWallet() {
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureWallet).call(this, { skipWalletLogin: true });
      }
      async setupOrUpdateMfa() {
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureWallet).call(this, { skipWalletLogin: true });
          const result = await __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").sendSetupMfaRequest();
          assertSuccess(result.payload);
          __classPrivateFieldSet(this, _AirService_loginResult, {
              ...__classPrivateFieldGet(this, _AirService_loginResult, "f"),
              isMFASetup: true,
          }, "f");
      }
      /**
       * @experimental This feature has not been officially released and might change in the future.
       */
      async claimAirId(options) {
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureWallet).call(this);
          const result = await __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").sendClaimIdRequest(options ?? {});
          assertSuccess(result.payload);
          return { airId: result.payload.airId };
      }
      /**
       * @experimental This feature has not been officially released and might change in the future.
       */
      async showSwapUI(options) {
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureWallet).call(this);
          const result = await __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").sendShowSwapUIRequest(options);
          assertSuccess(result.payload);
          return result.payload;
      }
      /**
       * @experimental This feature has not been officially released and might change in the future.
       */
      async showOnRampUI(options) {
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureWallet).call(this);
          const result = await __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").sendShowOnRampUIRequest(options);
          assertSuccess(result.payload);
      }
      /**
       * @experimental This feature has not been officially released and might change in the future.
       */
      async showTransferUI(options) {
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureWallet).call(this);
          const result = await __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").sendShowTransferUIRequest(options);
          assertSuccess(result.payload);
          return {
              txHash: result.payload.txHash,
              symbol: result.payload.symbol,
              chainId: result.payload.chainId,
              decimals: result.payload.decimals,
              address: result.payload.address,
              recipientAddress: result.payload.recipientAddress,
              amount: result.payload.amount,
          };
      }
      /**
       * @experimental This feature has not been officially released and might change in the future.
       */
      async showReceiveUI() {
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureWallet).call(this);
          const result = await __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").sendShowReceiveUIRequest();
          if (!result.payload.success) {
              // Cancelling the receive UI is a silent no-op.
              if (result.payload.error?.code === "auth/user-cancelled" ||
                  result.payload.errorName === "USER_CANCELLED")
                  return;
              assertSuccess(result.payload);
          }
      }
      async getAgentKeys() {
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureRecovery).call(this);
          const { payload } = await __classPrivateFieldGet(this, _AirService_recoveryMessagingService, "f").sendGetAgentKeysRequest();
          assertSuccess(payload);
          return payload.agentKeys.map((key) => ({
              id: key.id,
              createdAt: key.createdAt,
              ...(key.publicKey != null ? { publicKey: key.publicKey } : {}),
              ...(key.scope != null ? { scope: key.scope } : {}),
              ...(key.nickname != null ? { nickname: key.nickname } : {}),
          }));
      }
      /**
       * Bind an agent key for the logged-in holder.
       * `publicKey` is required only when `scope` includes `wallet.sign` (PIN MFA).
       * Credential-only scopes may omit it, same as partner REST bind.
       */
      async registerAgentKey(options = {}) {
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureRecovery).call(this);
          const publicKey = options.publicKey?.trim() || undefined;
          const scope = options.scope?.trim() || undefined;
          const { payload } = await __classPrivateFieldGet(this, _AirService_recoveryMessagingService, "f").sendRegisterAgentKeyRequest({
              ...(publicKey ? { publicKey } : {}),
              ...(scope ? { scope } : {}),
          });
          assertSuccess(payload);
          return {
              id: payload.id,
              createdAt: payload.createdAt,
              ...(payload.publicKey != null ? { publicKey: payload.publicKey } : {}),
              ...(payload.scope != null ? { scope: payload.scope } : {}),
              ...(payload.nickname != null ? { nickname: payload.nickname } : {}),
          };
      }
      async removeAgentKey(id) {
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureRecovery).call(this);
          const { payload } = await __classPrivateFieldGet(this, _AirService_recoveryMessagingService, "f").sendRemoveAgentKeyRequest({ id });
          assertSuccess(payload);
      }
      async getUserInfo() {
          __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_assertLoggedIn).call(this);
          const info = await __classPrivateFieldGet(this, _AirService_authMessagingService, "f").sendPartnerUserInfoRequest();
          assertSuccess(info.payload);
          return {
              partnerId: info.payload.partnerId,
              airId: info.payload.airId,
              user: {
                  id: info.payload.user.id,
                  abstractAccountAddress: info.payload.user.abstractAccountAddress,
                  email: info.payload.user.email,
                  wallet: info.payload.user.wallet,
                  isMFASetup: (info.payload.user.activeMfaMethods?.length ?? 0) > 0,
              },
          };
      }
      async updateSessionConfig(config) {
          __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_assertInitialized).call(this);
          __classPrivateFieldSet(this, _AirService_sessionConfig, config, "f");
          const resultsPromise = [__classPrivateFieldGet(this, _AirService_authMessagingService, "f").sendUpdateSessionConfigRequest(config)];
          if (__classPrivateFieldGet(this, _AirService_walletInitialization, "f")) {
              resultsPromise.push(__classPrivateFieldGet(this, _AirService_walletInitialization, "f")
                  .then(() => __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").sendUpdateSessionConfigRequest(config))
                  .catch(() => null));
          }
          if (__classPrivateFieldGet(this, _AirService_recoveryInitialization, "f")) {
              resultsPromise.push(__classPrivateFieldGet(this, _AirService_recoveryInitialization, "f")
                  .then(() => __classPrivateFieldGet(this, _AirService_recoveryMessagingService, "f").sendUpdateSessionConfigRequest(config))
                  .catch(() => null));
          }
          if (__classPrivateFieldGet(this, _AirService_credentialsInitialization, "f")) {
              resultsPromise.push(__classPrivateFieldGet(this, _AirService_credentialsInitialization, "f")
                  .then(() => __classPrivateFieldGet(this, _AirService_credentialMessagingService, "f").sendUpdateSessionConfigRequest(config))
                  .catch(() => null));
          }
          const results = await Promise.all(resultsPromise);
          for (const result of results) {
              if (result)
                  assertSuccess(result.payload);
          }
          const first = results[0];
          if (!first) {
              throw new AirKitError("internal/unknown", "No session config response");
          }
          const sessionConfig = {
              locale: first.payload.locale,
              currency: first.payload.currency,
          };
          __classPrivateFieldSet(this, _AirService_sessionConfig, sessionConfig, "f");
          return sessionConfig;
      }
      async goToPartner(partnerUrl) {
          __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_assertLoggedIn).call(this);
          const result = await __classPrivateFieldGet(this, _AirService_authMessagingService, "f").sendCrossPartnerTokenRequest(partnerUrl);
          assertSuccess(result.payload);
          return {
              urlWithToken: result.payload.urlWithToken,
          };
      }
      async startRecovery(payload) {
          const result = await __classPrivateFieldGet(this, _AirService_authMessagingService, "f").sendAccountRecoveryRequest(payload);
          assertSuccess(result.payload);
      }
      async getAccessToken() {
          __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_assertLoggedIn).call(this);
          const result = await __classPrivateFieldGet(this, _AirService_authMessagingService, "f").sendPartnerAccessTokenRequest();
          assertSuccess(result.payload);
          if (!result.payload.partnerAccessToken) {
              throw new AirKitError("auth/unauthorized", "Partner access token not found in response");
          }
          return { token: result.payload.partnerAccessToken };
      }
      async logout() {
          __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_assertLoggedIn).call(this);
          // Clear up credentials first to avoid issues with wallet and auth messaging services
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_cleanUpCredential).call(this);
          await Promise.all([
              __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_cleanUpWallet).call(this),
              __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_cleanUpRecovery).call(this),
              __classPrivateFieldGet(this, _AirService_authMessagingService, "f").logout(),
          ]);
      }
      async cleanUp() {
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_cleanUpCredential).call(this);
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_cleanUpRecovery).call(this);
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_cleanUpWallet).call(this);
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_cleanUpAuth).call(this);
          __classPrivateFieldSet(this, _AirService_airEventListener, [], "f");
          __classPrivateFieldSet(this, _AirService_sessionId, undefined, "f");
          __classPrivateFieldSet(this, _AirService_buildEnv, undefined, "f");
      }
      on(listener) {
          if (__classPrivateFieldGet(this, _AirService_airEventListener, "f").indexOf(listener) < 0)
              __classPrivateFieldGet(this, _AirService_airEventListener, "f").push(listener);
      }
      off(listener) {
          if (__classPrivateFieldGet(this, _AirService_airEventListener, "f").indexOf(listener) >= 0)
              __classPrivateFieldGet(this, _AirService_airEventListener, "f").splice(__classPrivateFieldGet(this, _AirService_airEventListener, "f").indexOf(listener), 1);
      }
      async preloadCredential() {
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureCredential).call(this);
      }
      /**
       * @param headless When true, never shows the credential UI: confirmation is
       * granted and the result is returned automatically. Where the interactive flow
       * would prompt to reissue an existing on-chain credential, headless resolves
       * without reissuing. Errors that would otherwise require a user-facing CTA
       * reject the returned promise instead.
       */
      async issueCredential({ authToken, issuerDid, credentialId, credentialSubject, curve, waitForOnchainCompletion, headless, }) {
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureCredential).call(this);
          const response = await __classPrivateFieldGet(this, _AirService_credentialMessagingService, "f").sendIssueCredentialRequest({
              partnerToken: authToken,
              issuerDid,
              credentialId,
              credentialSubject,
              curve,
              waitForOnchainCompletion,
              headless,
          });
          const { payload } = response;
          if (payload.closeDApp) {
              window.close();
          }
          assertSuccess(payload);
          return {
              cakPublicKey: payload.cakPublicKey,
          };
      }
      /**
       * @param headless When true, never shows the credential UI: consent is granted,
       * disclosure (if `fieldsToDisclose` lists claims or is `"*"`) is signed, and the result is returned
       * automatically. `redirectUrl` is ignored in this mode. Errors that would otherwise
       * require a user-facing CTA (e.g. an unrecoverable technical failure) reject the
       * returned promise instead.
       * @param nonce Challenge for SD-JWT key binding. Optional; ignored for non
       *   `SD_JWT_VC` programs. When provided, bound into the key-binding JWT as
       *   `nonce`. When `undefined`, the presentation omits the KB-JWT.
       * @param fieldsToDisclose Selective claim paths, or `"*"` for every disclosable
       *   claim. Omit or pass `[]` to present only plaintext SD-JWT claims.
       */
      async verifyCredential({ authToken, programId, redirectUrl, fieldsToDisclose, nonce, headless, }) {
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureCredential).call(this);
          const { payload } = await __classPrivateFieldGet(this, _AirService_credentialMessagingService, "f").sendVerifyCredentialRequest({
              partnerToken: authToken,
              programId,
              redirectUrl,
              fieldsToDisclose,
              nonce: nonce ?? undefined,
              headless,
          });
          assertSuccess(payload);
          return payload.verificationResult;
      }
      async requestOid4vp({ authToken, request, headless, }) {
          const resolvedRequest = await resolveOid4vpRequest(request);
          if (!resolvedRequest.ok) {
              throw new AirKitError("config/invalid", resolvedRequest.message);
          }
          const parsedResponseMode = parseOid4vpResponseMode(getEffectiveOid4vpRequest(resolvedRequest.value));
          if (!parsedResponseMode.ok) {
              throw new AirKitError("config/invalid", parsedResponseMode.message);
          }
          __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_assertLoggedIn).call(this);
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureCredential).call(this);
          const { payload } = await __classPrivateFieldGet(this, _AirService_credentialMessagingService, "f").sendOid4vpRequest({
              partnerToken: authToken,
              request: resolvedRequest.value,
              headless,
          });
          assertSuccess(payload);
          const response = {
              vp_token: payload.vp_token,
              ...(payload.id_token !== undefined ? { id_token: payload.id_token } : {}),
              ...(payload.state !== undefined ? { state: payload.state } : {}),
          };
          if (!parsedResponseMode.value.directPost)
              return response;
          try {
              const directPostResult = await postOid4vpResponse({
                  responseUri: parsedResponseMode.value.directPost.responseUri,
                  response,
              });
              return {
                  ...response,
                  ...(directPostResult.redirectUri === undefined
                      ? {}
                      : { redirect_uri: directPostResult.redirectUri }),
              };
          }
          catch (error) {
              throw ensureAirKitError(error);
          }
      }
  }
  _AirService_loginResult = new WeakMap(), _AirService_buildEnv = new WeakMap(), _AirService_enableLogging = new WeakMap(), _AirService_partnerId = new WeakMap(), _AirService_sessionId = new WeakMap(), _AirService_sessionConfig = new WeakMap(), _AirService_authMessagingService = new WeakMap(), _AirService_authIframeController = new WeakMap(), _AirService_isAuthInitialized = new WeakMap(), _AirService_popupLogin = new WeakMap(), _AirService_pendingPopupLogin = new WeakMap(), _AirService_airEventListener = new WeakMap(), _AirService_walletMessagingService = new WeakMap(), _AirService_walletIframeController = new WeakMap(), _AirService_walletInitialization = new WeakMap(), _AirService_walletLoggedInResult = new WeakMap(), _AirService_airWalletProvider = new WeakMap(), _AirService_recoveryInitialization = new WeakMap(), _AirService_recoveryMessagingService = new WeakMap(), _AirService_recoveryIframeController = new WeakMap(), _AirService_credentialsInitialization = new WeakMap(), _AirService_credentialMessagingService = new WeakMap(), _AirService_credentialIframeController = new WeakMap(), _AirService_credentialNetwork = new WeakMap(), _AirService_instances = new WeakSet(), _AirService_requestLogin = async function _AirService_requestLogin(payload) {
      const { payload: response } = await __classPrivateFieldGet(this, _AirService_authMessagingService, "f").sendLoginRequest(payload);
      assertSuccess(response);
      return __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_assignAndTriggerLoginResult).call(this, response);
  }, _AirService_openLoginPopup = function _AirService_openLoginPopup() {
      const startUrl = __classPrivateFieldGet(this, _AirService_popupLogin, "f")?.startUrl;
      const frame = __classPrivateFieldGet(this, _AirService_authIframeController, "f")?.iframeElement?.name;
      if (!startUrl || !frame)
          return null;
      return openLoginPopup(startUrl, { frame, partnerId: __classPrivateFieldGet(this, _AirService_partnerId, "f") }, (loginId) => {
          void __classPrivateFieldGet(this, _AirService_authMessagingService, "f").sendLoginPopupClosed(loginId);
      });
  }, _AirService_stripGoogleRedirectParamsFromUrl = function _AirService_stripGoogleRedirectParamsFromUrl() {
      try {
          const url = new URL(window.location.href);
          let changed = false;
          if (url.searchParams.has("airkit_login_error")) {
              url.searchParams.delete("airkit_login_error");
              changed = true;
          }
          // Preserve the fragment unless we are removing `airkit_handoff`. Running
          // hash-router / anchor fragments (#/route, #section) through
          // URLSearchParams.toString() rewrites them (e.g. #/route → #%2Froute=).
          let hashSuffix = url.hash;
          const rawHash = url.hash.startsWith("#") ? url.hash.slice(1) : url.hash;
          if (rawHash) {
              const hashParams = new URLSearchParams(rawHash);
              if (hashParams.has("airkit_handoff")) {
                  hashParams.delete("airkit_handoff");
                  const remaining = hashParams.toString();
                  hashSuffix = remaining ? `#${remaining}` : "";
                  changed = true;
              }
          }
          if (!changed)
              return;
          // Prefer pathname + search (+ hash) over url.toString(). Passing a full
          // absolute URL to replaceState is flaky for fragment removal in some
          // WebKit builds; this form reliably updates the address bar.
          const next = url.pathname + url.search + hashSuffix;
          window.history.replaceState(window.history.state, "", next);
      }
      catch (error) {
          log.warn("Failed to strip Google redirect params from URL", error);
      }
  }, _AirService_assertInitialized = function _AirService_assertInitialized() {
      if (!__classPrivateFieldGet(this, _AirService_isAuthInitialized, "f"))
          throw new AirKitError("sdk/not-initialized", "Service is not initialized");
  }, _AirService_assertLoggedIn = function _AirService_assertLoggedIn() {
      __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_assertInitialized).call(this);
      if (!this.isLoggedIn)
          throw new AirKitError("sdk/not-logged-in", "User not logged in");
  }, _AirService_getBuildEnv = function _AirService_getBuildEnv() {
      if (!__classPrivateFieldGet(this, _AirService_buildEnv, "f")) {
          throw new AirKitError("sdk/not-initialized", "Service is not initialized");
      }
      return __classPrivateFieldGet(this, _AirService_buildEnv, "f");
  }, _AirService_ensureCredential = async function _AirService_ensureCredential() {
      __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_assertInitialized).call(this);
      void __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureWallet).call(this, { skipWalletLogin: true });
      try {
          if (!__classPrivateFieldGet(this, _AirService_credentialsInitialization, "f"))
              __classPrivateFieldSet(this, _AirService_credentialsInitialization, __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_initializeCredentials).call(this), "f");
          await __classPrivateFieldGet(this, _AirService_credentialsInitialization, "f");
      }
      catch (error) {
          __classPrivateFieldSet(this, _AirService_credentialsInitialization, undefined, "f");
          log.warn("Error ensuring credentials", error);
          throw ensureAirKitError(error);
      }
  }, _AirService_initializeCredentials = async function _AirService_initializeCredentials() {
      if (__classPrivateFieldGet(this, _AirService_credentialsInitialization, "f")) {
          throw new AirKitError("sdk/already-initializing", "Already initializing credentials");
      }
      const { credentialUrl } = getAirUrls(__classPrivateFieldGet(this, _AirService_instances, "m", _AirService_getBuildEnv).call(this), __classPrivateFieldGet(this, _AirService_credentialNetwork, "f"));
      const credentialIframeOrigin = new URL(credentialUrl).origin;
      let closeDApp = false;
      // Installed before the iframe exists so no announcement can be missed.
      const handshake = startIframeHandshake({
          announcement: AirCredentialMessageTypes.SERVICE_STARTED,
          origin: credentialIframeOrigin,
          getSource: () => __classPrivateFieldGet(this, _AirService_credentialIframeController, "f")?.iframeElement?.contentWindow,
          requestInitialization: async () => {
              const { payload } = await __classPrivateFieldGet(this, _AirService_credentialMessagingService, "f").sendInitializationRequest({
                  sessionId: __classPrivateFieldGet(this, _AirService_sessionId, "f"),
                  partnerId: __classPrivateFieldGet(this, _AirService_partnerId, "f"),
                  enableLogging: __classPrivateFieldGet(this, _AirService_enableLogging, "f"),
                  sdkVersion: airKitVersion,
                  partnerDAppUrl: window.location.href,
                  enableAutomation: this.shouldEnableAutomation(),
                  sessionConfig: __classPrivateFieldGet(this, _AirService_sessionConfig, "f"),
                  ...(__classPrivateFieldGet(this, _AirService_credentialNetwork, "f") && { credentialNetwork: __classPrivateFieldGet(this, _AirService_credentialNetwork, "f") }),
              });
              if (!payload.success) {
                  closeDApp = !!payload.closeDApp;
                  assertSuccess(payload);
              }
          },
      });
      try {
          __classPrivateFieldSet(this, _AirService_credentialIframeController, new IframeController("air-credential", credentialUrl), "f");
          const credentialIframe = __classPrivateFieldGet(this, _AirService_credentialIframeController, "f").createIframe();
          log.info(credentialUrl, "url loaded");
          await __classPrivateFieldGet(this, _AirService_credentialMessagingService, "f").open(credentialIframe);
          __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_subscribeToCredentialEvents).call(this);
          await handshake.initialized;
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureWallet).call(this, { skipWalletLogin: true });
          void __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_ensureWallet).call(this); // this call triggers wallet login for later usage
          log.info("Credential service initialized successfully");
      }
      catch (error) {
          log.warn("Error initializing credentials", error);
          handshake.dispose();
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_cleanUpCredential).call(this);
          if (closeDApp) {
              window.close();
          }
          throw ensureAirKitError(error);
      }
  }, _AirService_subscribeToCredentialEvents = function _AirService_subscribeToCredentialEvents() {
      __classPrivateFieldGet(this, _AirService_credentialMessagingService, "f").messages$.subscribe(async (message) => {
          switch (message.type) {
              case AirCredentialMessageTypes.CREDENTIAL_IFRAME_VISIBILITY_REQUEST: {
                  __classPrivateFieldGet(this, _AirService_credentialIframeController, "f")?.setIframeVisibility(message.payload.visible);
                  __classPrivateFieldGet(this, _AirService_credentialIframeController, "f")?.updateIframeState();
                  __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_refocusTopmostVisibleIframe).call(this);
                  break;
              }
          }
      });
  }, _AirService_cleanUpCredential = async function _AirService_cleanUpCredential() {
      if (!__classPrivateFieldGet(this, _AirService_isAuthInitialized, "f"))
          return;
      const credentialController = __classPrivateFieldGet(this, _AirService_credentialIframeController, "f");
      const credentialIframeElement = credentialController?.iframeElement;
      if (credentialController &&
          isElement(credentialIframeElement) &&
          window.document.body.contains(credentialIframeElement)) {
          await __classPrivateFieldGet(this, _AirService_credentialMessagingService, "f").logout();
          credentialController.destroy();
          __classPrivateFieldSet(this, _AirService_credentialIframeController, undefined, "f");
      }
      await __classPrivateFieldGet(this, _AirService_credentialMessagingService, "f").close();
      __classPrivateFieldSet(this, _AirService_credentialsInitialization, undefined, "f");
  }, _AirService_ensureWallet = async function _AirService_ensureWallet(option) {
      __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_assertInitialized).call(this);
      if (!__classPrivateFieldGet(this, _AirService_walletInitialization, "f"))
          __classPrivateFieldSet(this, _AirService_walletInitialization, __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_initializeWallet).call(this, option), "f");
      if (__classPrivateFieldGet(this, _AirService_walletLoggedInResult, "f"))
          return __classPrivateFieldGet(this, _AirService_walletLoggedInResult, "f");
      try {
          const result = await __classPrivateFieldGet(this, _AirService_walletInitialization, "f");
          if (option?.skipWalletLogin || result.isWalletLoggedIn) {
              return __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_createWalletInitializedResult).call(this, result);
          }
      }
      catch (error) {
          __classPrivateFieldSet(this, _AirService_walletInitialization, undefined, "f");
          log.warn("Error initializing wallet", error);
          throw ensureAirKitError(error);
      }
      if (__classPrivateFieldGet(this, _AirService_walletLoggedInResult, "f"))
          return __classPrivateFieldGet(this, _AirService_walletLoggedInResult, "f");
      const walletLoginResult = await __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").sendLoginRequest();
      assertSuccess(walletLoginResult.payload);
      return __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_createWalletInitializedResult).call(this, walletLoginResult.payload);
  }, _AirService_initializeWallet = async function _AirService_initializeWallet(option) {
      if (__classPrivateFieldGet(this, _AirService_walletInitialization, "f"))
          throw new AirKitError("sdk/already-initializing", "Already initializing");
      const { walletUrl } = getAirUrls(__classPrivateFieldGet(this, _AirService_instances, "m", _AirService_getBuildEnv).call(this), __classPrivateFieldGet(this, _AirService_credentialNetwork, "f"));
      const walletIframeOrigin = new URL(walletUrl).origin;
      // Installed before the iframe exists so no announcement can be missed.
      const handshake = startIframeHandshake({
          announcement: AirWalletMessageTypes.SERVICE_STARTED,
          origin: walletIframeOrigin,
          getSource: () => __classPrivateFieldGet(this, _AirService_walletIframeController, "f")?.iframeElement?.contentWindow,
          requestInitialization: async () => {
              const { payload } = await __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").sendInitializationRequest({
                  sessionId: __classPrivateFieldGet(this, _AirService_sessionId, "f"),
                  partnerId: __classPrivateFieldGet(this, _AirService_partnerId, "f"),
                  partnerDAppUrl: window.location.href,
                  enableLogging: __classPrivateFieldGet(this, _AirService_enableLogging, "f"),
                  sdkVersion: airKitVersion,
                  enableAutomation: this.shouldEnableAutomation(),
                  sessionConfig: __classPrivateFieldGet(this, _AirService_sessionConfig, "f"),
              });
              assertSuccess(payload);
          },
      });
      try {
          __classPrivateFieldSet(this, _AirService_walletIframeController, new IframeController("air-wallet", walletUrl), "f");
          const walletIframe = __classPrivateFieldGet(this, _AirService_walletIframeController, "f").createIframe();
          log.info(walletUrl, "url loaded");
          await __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").open(walletIframe);
          __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_subscribeToWalletEvents).call(this);
          await __classPrivateFieldGet(this, _AirService_airWalletProvider, "f").startEventMessageListening(walletIframe);
          const walletInitPromise = __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").onInitialized();
          await handshake.initialized;
          if (!this.isLoggedIn && !option?.skipWalletLogin) {
              await __classPrivateFieldGet(this, _AirService_authMessagingService, "f").onLoggedIn();
          }
          const walletInitResult = await walletInitPromise;
          assertSuccess(walletInitResult.payload);
          if (!__classPrivateFieldGet(this, _AirService_walletLoggedInResult, "f") && walletInitResult.payload.isWalletLoggedIn) {
              __classPrivateFieldSet(this, _AirService_walletLoggedInResult, __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_createWalletInitializedResult).call(this, walletInitResult.payload), "f");
              __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_triggerWalletInitialized).call(this, __classPrivateFieldGet(this, _AirService_walletLoggedInResult, "f"));
          }
          return walletInitResult.payload;
      }
      catch (error) {
          log.warn("Error initializing wallet", error);
          handshake.dispose();
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_cleanUpWallet).call(this);
          throw ensureAirKitError(error);
      }
  }, _AirService_subscribeToWalletEvents = function _AirService_subscribeToWalletEvents() {
      __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").messages$.subscribe(async (msg) => {
          switch (msg.type) {
              case AirWalletMessageTypes.WALLET_IFRAME_VISIBILITY_REQUEST: {
                  __classPrivateFieldGet(this, _AirService_walletIframeController, "f")?.setIframeVisibility(msg.payload.visible);
                  __classPrivateFieldGet(this, _AirService_walletIframeController, "f")?.updateIframeState();
                  __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_refocusTopmostVisibleIframe).call(this);
                  break;
              }
              case AirWalletMessageTypes.WALLET_LOGIN_RESPONSE: {
                  if (msg.payload.success === true && !__classPrivateFieldGet(this, _AirService_walletLoggedInResult, "f")) {
                      __classPrivateFieldSet(this, _AirService_walletLoggedInResult, __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_createWalletInitializedResult).call(this, msg.payload), "f");
                      __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_triggerWalletInitialized).call(this, __classPrivateFieldGet(this, _AirService_walletLoggedInResult, "f"));
                  }
                  break;
              }
              case AirWindowMessageTypes.OPEN_WINDOW_REQUEST: {
                  try {
                      const onRetry = async () => {
                          const { payload } = await __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").sendOpenWindowRetryRequest(msg.payload.windowId);
                          assertSuccess(payload);
                      };
                      const { windowController, port } = await WindowService$1.openAndInitializeWalletServiceWindow({
                          url: msg.payload.url,
                          windowId: msg.payload.windowId,
                          sessionId: __classPrivateFieldGet(this, _AirService_sessionId, "f"),
                          partnerId: __classPrivateFieldGet(this, _AirService_partnerId, "f"),
                          enableLogging: __classPrivateFieldGet(this, _AirService_enableLogging, "f"),
                          sdkVersion: airKitVersion,
                          enableAutomation: this.shouldEnableAutomation(),
                          onRetry,
                      });
                      windowController.onClose(async () => await __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").sendWindowClosed(msg.payload.windowId));
                      await __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").sendOpenWindowSuccessResponse(msg.payload.windowId, port);
                  }
                  catch (err) {
                      const error = ensureError(err);
                      await __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").sendOpenWindowErrorResponse(msg.payload.windowId, error);
                  }
                  break;
              }
          }
      });
  }, _AirService_triggerEventListeners = function _AirService_triggerEventListeners(data) {
      __classPrivateFieldGet(this, _AirService_airEventListener, "f").forEach((listener) => {
          listener(data);
      });
  }, _AirService_triggerAirAuthInitialized = function _AirService_triggerAirAuthInitialized(result) {
      __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_triggerEventListeners).call(this, { event: "initialized", result });
  }, _AirService_triggerAirAuthLoggedIn = function _AirService_triggerAirAuthLoggedIn() {
      const loginResult = __classPrivateFieldGet(this, _AirService_loginResult, "f");
      if (!loginResult)
          return;
      __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_triggerEventListeners).call(this, {
          event: "logged_in",
          result: loginResult,
      });
  }, _AirService_triggerAirAuthLoggedOut = function _AirService_triggerAirAuthLoggedOut() {
      __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_triggerEventListeners).call(this, { event: "logged_out" });
  }, _AirService_triggerWalletInitialized = function _AirService_triggerWalletInitialized(result) {
      __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_triggerEventListeners).call(this, {
          event: "wallet_initialized",
          result,
      });
  }, _AirService_assignAndTriggerLoginResult = function _AirService_assignAndTriggerLoginResult(payload) {
      if (!__classPrivateFieldGet(this, _AirService_loginResult, "f")) {
          __classPrivateFieldSet(this, _AirService_loginResult, {
              isLoggedIn: true,
              id: payload.id,
              abstractAccountAddress: payload.abstractAccountAddress,
              abstractAccountAddresses: payload.abstractAccountAddresses,
              token: payload.partnerAccessToken,
              isMFASetup: (payload.activeMfaMethods?.length ?? 0) > 0,
          }, "f");
          __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_triggerAirAuthLoggedIn).call(this);
      }
      return __classPrivateFieldGet(this, _AirService_loginResult, "f");
  }, _AirService_createWalletInitializedResult = function _AirService_createWalletInitializedResult(payload) {
      if ("isWalletLoggedIn" in payload && !payload.isWalletLoggedIn) {
          return {
              abstractAccountAddress: null,
              isMFASetup: __classPrivateFieldGet(this, _AirService_loginResult, "f")?.isMFASetup ?? false,
          };
      }
      return {
          abstractAccountAddress: payload.addresses.aa,
          isMFASetup: (payload.activeMfaMethods?.length ?? 0) > 0,
      };
  }, _AirService_cleanUpAuth = async function _AirService_cleanUpAuth() {
      // Logout auth session
      await __classPrivateFieldGet(this, _AirService_authMessagingService, "f").logout();
      // Destroy the auth iframe
      const authController = __classPrivateFieldGet(this, _AirService_authIframeController, "f");
      const authIframeElement = authController?.iframeElement;
      if (authController &&
          isElement(authIframeElement) &&
          window.document.body.contains(authIframeElement)) {
          authController.destroy();
          __classPrivateFieldSet(this, _AirService_authIframeController, undefined, "f");
      }
      // Close the message service
      await __classPrivateFieldGet(this, _AirService_authMessagingService, "f").close();
      const pendingPopup = __classPrivateFieldGet(this, _AirService_pendingPopupLogin, "f")?.popup;
      pendingPopup?.stopWatching();
      // Nothing answers it any more: left open, it would end on its error panel.
      if (pendingPopup && !pendingPopup.window.closed)
          pendingPopup.window.close();
      __classPrivateFieldSet(this, _AirService_pendingPopupLogin, undefined, "f");
      __classPrivateFieldSet(this, _AirService_popupLogin, undefined, "f");
      __classPrivateFieldSet(this, _AirService_isAuthInitialized, false, "f");
  }, _AirService_cleanUpWallet = async function _AirService_cleanUpWallet() {
      if (!__classPrivateFieldGet(this, _AirService_isAuthInitialized, "f"))
          return;
      // Logout wallet and destroy the wallet iframe
      const walletController = __classPrivateFieldGet(this, _AirService_walletIframeController, "f");
      const walletIframeElement = walletController?.iframeElement;
      if (walletController &&
          isElement(walletIframeElement) &&
          window.document.body.contains(walletIframeElement)) {
          await __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").logout();
          walletController.destroy();
          __classPrivateFieldSet(this, _AirService_walletIframeController, undefined, "f");
      }
      // Close the message service
      await __classPrivateFieldGet(this, _AirService_walletMessagingService, "f").close();
      __classPrivateFieldSet(this, _AirService_walletLoggedInResult, undefined, "f");
      __classPrivateFieldSet(this, _AirService_walletInitialization, undefined, "f");
  }, _AirService_ensureRecovery = async function _AirService_ensureRecovery() {
      __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_assertInitialized).call(this);
      if (!__classPrivateFieldGet(this, _AirService_recoveryInitialization, "f")) {
          __classPrivateFieldSet(this, _AirService_recoveryInitialization, __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_initializeRecovery).call(this), "f");
      }
      try {
          await __classPrivateFieldGet(this, _AirService_recoveryInitialization, "f");
      }
      catch (error) {
          __classPrivateFieldSet(this, _AirService_recoveryInitialization, undefined, "f");
          log.warn("Error initializing recovery", error);
          throw ensureAirKitError(error);
      }
  }, _AirService_initializeRecovery = async function _AirService_initializeRecovery() {
      if (__classPrivateFieldGet(this, _AirService_recoveryInitialization, "f"))
          throw new AirKitError("sdk/already-initializing", "Already initializing");
      const { recoveryUrl } = getAirUrls(__classPrivateFieldGet(this, _AirService_instances, "m", _AirService_getBuildEnv).call(this), __classPrivateFieldGet(this, _AirService_credentialNetwork, "f"));
      const recoveryIframeOrigin = new URL(recoveryUrl).origin;
      // Installed before the iframe exists so no announcement can be missed.
      const handshake = startIframeHandshake({
          announcement: AirRecoveryMessageTypes.SERVICE_STARTED,
          origin: recoveryIframeOrigin,
          getSource: () => __classPrivateFieldGet(this, _AirService_recoveryIframeController, "f")?.iframeElement?.contentWindow,
          requestInitialization: async () => {
              const { payload } = await __classPrivateFieldGet(this, _AirService_recoveryMessagingService, "f").sendInitializationRequest({
                  sessionId: __classPrivateFieldGet(this, _AirService_sessionId, "f"),
                  partnerId: __classPrivateFieldGet(this, _AirService_partnerId, "f"),
                  partnerDAppUrl: window.location.href,
                  enableLogging: __classPrivateFieldGet(this, _AirService_enableLogging, "f"),
                  sdkVersion: airKitVersion,
                  enableAutomation: this.shouldEnableAutomation(),
                  sessionConfig: __classPrivateFieldGet(this, _AirService_sessionConfig, "f"),
              });
              assertSuccess(payload);
          },
      });
      try {
          __classPrivateFieldSet(this, _AirService_recoveryIframeController, new IframeController("air-recovery", recoveryUrl), "f");
          const recoveryIframe = __classPrivateFieldGet(this, _AirService_recoveryIframeController, "f").createIframe();
          log.info(recoveryUrl, "url loaded");
          await __classPrivateFieldGet(this, _AirService_recoveryMessagingService, "f").open(recoveryIframe);
          __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_subscribeToRecoveryEvents).call(this);
          const recoveryInitPromise = __classPrivateFieldGet(this, _AirService_recoveryMessagingService, "f").onInitialized();
          await handshake.initialized;
          await recoveryInitPromise;
      }
      catch (error) {
          log.warn("Error initializing recovery", error);
          handshake.dispose();
          await __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_cleanUpRecovery).call(this);
          throw ensureAirKitError(error);
      }
  }, _AirService_subscribeToRecoveryEvents = function _AirService_subscribeToRecoveryEvents() {
      __classPrivateFieldGet(this, _AirService_recoveryMessagingService, "f").messages$.subscribe(async (message) => {
          switch (message.type) {
              case AirRecoveryMessageTypes.RECOVERY_IFRAME_VISIBILITY_REQUEST: {
                  __classPrivateFieldGet(this, _AirService_recoveryIframeController, "f")?.setIframeVisibility(message.payload.visible);
                  __classPrivateFieldGet(this, _AirService_recoveryIframeController, "f")?.updateIframeState();
                  __classPrivateFieldGet(this, _AirService_instances, "m", _AirService_refocusTopmostVisibleIframe).call(this);
                  break;
              }
          }
      });
  }, _AirService_cleanUpRecovery = async function _AirService_cleanUpRecovery() {
      if (!__classPrivateFieldGet(this, _AirService_isAuthInitialized, "f"))
          return;
      // Logout recovery and destroy the recovery iframe
      const recoveryController = __classPrivateFieldGet(this, _AirService_recoveryIframeController, "f");
      const recoveryIframeElement = recoveryController?.iframeElement;
      if (recoveryController &&
          isElement(recoveryIframeElement) &&
          window.document.body.contains(recoveryIframeElement)) {
          await __classPrivateFieldGet(this, _AirService_recoveryMessagingService, "f").logout();
          recoveryController.destroy();
          __classPrivateFieldSet(this, _AirService_recoveryIframeController, undefined, "f");
      }
      // Close the message service
      await __classPrivateFieldGet(this, _AirService_recoveryMessagingService, "f").close();
      __classPrivateFieldSet(this, _AirService_recoveryInitialization, undefined, "f");
  }, _AirService_refocusTopmostVisibleIframe = function _AirService_refocusTopmostVisibleIframe() {
      const candidates = [
          __classPrivateFieldGet(this, _AirService_walletIframeController, "f"),
          __classPrivateFieldGet(this, _AirService_credentialIframeController, "f"),
          __classPrivateFieldGet(this, _AirService_authIframeController, "f"),
          __classPrivateFieldGet(this, _AirService_recoveryIframeController, "f"),
      ];
      for (const controller of candidates) {
          if (controller?.isVisible) {
              controller.focus();
              return;
          }
      }
  };

  exports.AirKitError = AirKitError;
  exports.AirService = AirService;
  exports.AirServiceError = AirServiceError;
  exports.BUILD_ENV = BUILD_ENV;
  exports.ChainDisconnectedError = ChainDisconnectedError;
  exports.IFRAME_NAME_PREFIX_SET = IFRAME_NAME_PREFIX_SET;
  exports.InternalRpcError = InternalRpcError;
  exports.InvalidParamsRpcError = InvalidParamsRpcError;
  exports.InvalidRequestRpcError = InvalidRequestRpcError;
  exports.MethodNotFoundRpcError = MethodNotFoundRpcError;
  exports.ProviderDisconnectedError = ProviderDisconnectedError;
  exports.ProviderRpcError = ProviderRpcError;
  exports.SwitchChainError = SwitchChainError;
  exports.TransactionRejectedRpcError = TransactionRejectedRpcError;
  exports.UnauthorizedProviderError = UnauthorizedProviderError;
  exports.UnsupportedProviderMethodError = UnsupportedProviderMethodError;
  exports.UserRejectedRequestError = UserRejectedRequestError;
  exports.assertSuccess = assertSuccess;
  exports.deserializeError = deserializeError;
  exports.ensureAirKitError = ensureAirKitError;
  exports.ensureProviderRpcError = ensureProviderRpcError;
  exports.isAirKitError = isAirKitError;
  exports.mocaDevnet = mocaDevnet;
  exports.mocaMainnet = mocaMainnet;
  exports.mocaTestnet = mocaTestnet;
  exports.rpcCodeFor = rpcCodeFor;
  exports.serializeError = serializeError;

}));
