# Dwasm Build Environment with Emscripten SDK and GL4ES
# Multi-stage build for optimized image size

# Stage 1: Build GL4ES library
FROM debian:bookworm-slim AS gl4es-builder

# Install build dependencies for GL4ES
RUN apt-get update && apt-get install -y \
    git \
    cmake \
    python3 \
    python3-pip \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Install Emscripten SDK
WORKDIR /opt
RUN git clone --depth 1 https://github.com/emscripten-core/emsdk.git
WORKDIR /opt/emsdk
RUN ./emsdk install latest && \
    ./emsdk activate latest

# Clone and build GL4ES
WORKDIR /opt
RUN git clone --depth 1 https://github.com/ptitSeb/gl4es.git
WORKDIR /opt/gl4es
RUN mkdir build && cd build && \
    export EMSDK=/opt/emsdk && \
    . /opt/emsdk/emsdk_env.sh && \
    emcmake cmake .. \
        -DCMAKE_BUILD_TYPE=Release \
        -DNOX11=ON \
        -DNOEGL=ON \
        -DSTATICLIB=ON && \
    emmake make -j$(nproc)

# Stage 2: Main build environment
FROM debian:bookworm-slim

# Install runtime dependencies
RUN apt-get update && apt-get install -y \
    git \
    cmake \
    python3 \
    python3-pip \
    build-essential \
    nodejs \
    npm \
    brotli \
    gzip \
    optipng \
    jpegoptim \
    pngquant \
    && rm -rf /var/lib/apt/lists/*

# Install Emscripten SDK
WORKDIR /opt
RUN git clone --depth 1 https://github.com/emscripten-core/emsdk.git
WORKDIR /opt/emsdk
RUN ./emsdk install latest && \
    ./emsdk activate latest

# Copy GL4ES from builder stage
COPY --from=gl4es-builder /opt/gl4es/build /opt/gl4es/build
COPY --from=gl4es-builder /opt/gl4es/include /opt/gl4es/include

# Install Node.js build tools globally
RUN npm install -g \
    terser \
    cssnano-cli \
    esbuild \
    html-minifier-terser

# Set up environment variables
ENV EMSDK=/opt/emsdk
ENV EM_CONFIG=/opt/emsdk/.emscripten
ENV EM_CACHE=/opt/emsdk/upstream/emscripten/cache
ENV GL4ES_PATH=/opt/gl4es/build

# Add Emscripten to PATH
ENV PATH="/opt/emsdk:/opt/emsdk/upstream/emscripten:${PATH}"

# Create working directory
WORKDIR /workspace

# Copy entrypoint script
COPY scripts/docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
CMD ["/bin/bash"]
