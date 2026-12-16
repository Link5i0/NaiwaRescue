// Only substitute the identical PCM clips exported from this WebGL build.
(() => {
  const files = {"998d250669cede7001296a89189cba3b85b6f01df34beb24e9d202339e05d48e":"998d250669cede70.wav","48c6f4d3a3d396a950a1b95f0c9677bdee1ea6394dc1cdaafe47afe643cb600e":"48c6f4d3a3d396a9.wav","113f0214b13e1c1feeb34f70e54e36fc7c0a0ce470dc31f09e5ed6cbc25653ed":"113f0214b13e1c1f.wav","ca694e8e3c29b4cd9e40d58b1b7178db6cfe32179f6a7dd94f8ba37c6f8268cd":"ca694e8e3c29b4cd.wav","4580de8ae6be0f5ecf831f9f79978973f779c24820bcb44f72db333d4f7769c3":"4580de8ae6be0f5e.wav","6fa2df261bed11936cd6ced3f5696f8b9a5b41f68cee433267f5ea7362e129f1":"6fa2df261bed1193.wav","ff948753136d5f21b1ec2bee137e7c1350bbfe0c629027fbe7a539cfbe170695":"ff948753136d5f21.wav","735345de0a16cc1afb77584f0d065eddcc5f3fea46bd4cdbcbbe3d43a3c26bdc":"735345de0a16cc1a.wav","799ade11de9073e994733a9eabb3c185e55ec14a09a34ca8ff4b128fa7c1b71d":"799ade11de9073e9.wav","98454e32d0581ee9c2110f0be22714d5236fc11b28fcc389f66ccd870a2d756f":"98454e32d0581ee9.wav","5d9cc65d9503485731d89bffdccf1676b24cf865a4e3401ea06234d9f1a124ee":"5d9cc65d95034857.wav","66f0b8686d8630a902e1db1a84be0c78768b1b9826ca125034648b4540cc4602":"66f0b8686d8630a9.wav","2c4c59e0dbe7513b5411e380dd4a034e394fa1cc0377624e72079b5a31b957ab":"2c4c59e0dbe7513b.wav"};
  const base = new URL("audio-fallback/", document.currentScript.src);
  for (const Ctor of new Set([window.AudioContext, window.webkitAudioContext, window.OfflineAudioContext, window.webkitOfflineAudioContext])) {
    if (!Ctor) continue;
    const proto = Ctor.prototype;
    const native = proto.decodeAudioData;
    if (typeof native !== "function" || native.naiwaFallback) continue;
    const compatible = function (bytes, success, failure) {
      // decodeAudioData consumes its input, so keep a small fingerprint first.
      const head = bytes instanceof ArrayBuffer && bytes.byteLength >= 1024 ? bytes.slice(0, 1024) : null;
      const isPackAudio = head && new TextDecoder().decode(new Uint8Array(head, 4, 8)) === "ftypmp42";
      const result = native.call(this, bytes).catch(async (err) => {
        if (!isPackAudio || !globalThis.crypto?.subtle) throw err;
        const digest = await crypto.subtle.digest("SHA-256", head);
        const key = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
        if (!Object.hasOwn(files, key)) throw err;
        const fallback = await fetch(new URL(files[key], base));
        if (!fallback.ok) throw err;
        return native.call(this, await fallback.arrayBuffer());
      });
      // Keep legacy callback callers and promise callers working without swallowing the error.
      if (typeof success === "function" || typeof failure === "function") {
        result.then(
          clip => { if (typeof success === "function") success(clip); },
          err => { if (typeof failure === "function") failure(err); }
        );
        result.catch(() => {});
      }
      return result;
    };
    compatible.naiwaFallback = true;
    Object.defineProperty(proto, "decodeAudioData", {value: compatible, configurable: true, writable: true});
  }
})();
