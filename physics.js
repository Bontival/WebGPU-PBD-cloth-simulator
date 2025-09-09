function perspectiveLH(fovRad, aspect, near, far, prspctv) {
    const f = 1.0 / Math.tan(0.5 * fovRad);
    const rangeInv = 1.0 / (far - near);

    prspctv.set([
        f/aspect, 0.0, 0.0, 0.0,
        0.0, f, 0.0, 0.0,
        0.0, 0.0, far * rangeInv, 1.0,
        0.0, 0.0, -far * near * rangeInv, 0.0
    ])
}

function generateClothObject(vertsPerSide, clothLength)
{
    if (!(vertsPerSide % 2)) vertsPerSide++;
    const startCoordX = -clothLength / 2.0;
    const startCoordZ = clothLength / 2.0;
    const increment = clothLength / (vertsPerSide - 1.0);
    var movingVertInd;
    const elemSizeVerts = 8;
    const verts = new Float32Array(elemSizeVerts * vertsPerSide*vertsPerSide);
    for (let t_1 = 0; t_1 < vertsPerSide; t_1++)
    {
        for (let t_2 = 0; t_2 < vertsPerSide; t_2++)
        {
            verts[elemSizeVerts * (t_1 * vertsPerSide + t_2)] = startCoordX + t_2 * increment;
            verts[elemSizeVerts * (t_1 * vertsPerSide + t_2) + 1] = -1.0;
            verts[elemSizeVerts * (t_1 * vertsPerSide + t_2) + 2] = startCoordZ - t_1 * increment;
            verts[elemSizeVerts * (t_1 * vertsPerSide + t_2) + 3] = 1;
            
            verts[elemSizeVerts * (t_1 * vertsPerSide + t_2) + 4] = 0.7;
            verts[elemSizeVerts * (t_1 * vertsPerSide + t_2) + 5] = 0.7;
            verts[elemSizeVerts * (t_1 * vertsPerSide + t_2) + 6] = 0.7;

            if ((t_2 == (vertsPerSide - 1) / 2) &&  (t_1 == (vertsPerSide - 1) / 2))
            {
                movingVertInd = t_1 * vertsPerSide + t_2;
                
            }
            else if ((t_2 + t_1 == 0) || (t_2 + t_1 == 2 * (vertsPerSide - 1)) || (t_2 == 0 && t_1 == vertsPerSide - 1) || (t_1 == 0 && t_2 == vertsPerSide - 1))
                verts[elemSizeVerts * (t_1 * vertsPerSide + t_2) + 7] = 0; // fixed points
            else if ((t_2 == 0) || (t_2 == vertsPerSide - 1) || (t_1 == 0) || (t_1 == vertsPerSide - 1))            
                verts[elemSizeVerts * (t_1 * vertsPerSide + t_2) + 7] = 0.5;
            else
                verts[elemSizeVerts * (t_1 * vertsPerSide + t_2) + 7] = 0.25;
        }

    }

    const elemSize = 6;
    const inds = new Uint32Array(elemSize * (vertsPerSide - 1) * (vertsPerSide - 1));
    for (let t_1 = 0; t_1 < vertsPerSide - 1; t_1++)
    {
        for (let t_2 = 0; t_2 < vertsPerSide - 1; t_2++)
        {
            inds[elemSize * (t_1 * (vertsPerSide - 1.0) + t_2)] = t_1 * vertsPerSide + t_2;
            inds[elemSize * (t_1 * (vertsPerSide - 1.0) + t_2) + 1] = t_1 * vertsPerSide + t_2 + 1;
            inds[elemSize * (t_1 * (vertsPerSide - 1.0) + t_2) + 2] = (t_1 + 1) * vertsPerSide + t_2;
            
            inds[elemSize * (t_1 * (vertsPerSide - 1.0) + t_2) + 3] = (t_1 + 1) * vertsPerSide + t_2;
            inds[elemSize * (t_1 * (vertsPerSide - 1.0) + t_2) + 4] = t_1 * vertsPerSide + t_2 + 1;
            inds[elemSize * (t_1 * (vertsPerSide - 1.0) + t_2) + 5] = (t_1 + 1) * vertsPerSide + t_2 + 1;
        }
    }
    
    const elemSizeEdges = 6;
    const elemSizeRests = 3;
    const mainPassSize = elemSizeEdges * (vertsPerSide - 1) * (vertsPerSide - 1);
    const edgesCount = (2 * vertsPerSide * (vertsPerSide - 1) + (vertsPerSide - 1) * (vertsPerSide - 1));
    const edges = new Uint32Array(2 * edgesCount);
    const rests = new Float32Array(edgesCount);

    const springByteSize = 16;
    const springsBuffer = new ArrayBuffer(edgesCount * springByteSize);
    const dv = new DataView(springsBuffer);
    const diagDist = Math.sqrt(increment*increment + increment*increment)
    let springIndex = 0;
    for (let t_1 = 0; t_1 < vertsPerSide - 1; t_1++)
    {
        for (let t_2 = 0; t_2 < vertsPerSide - 1; t_2++)
        {
            edges[elemSizeEdges * (t_1 * (vertsPerSide - 1) + t_2)] = t_1 * vertsPerSide + t_2;
            edges[elemSizeEdges * (t_1 * (vertsPerSide - 1) + t_2) + 1] = t_1 * vertsPerSide + t_2 + 1;

            dv.setUint32(springIndex * springByteSize + 0, t_1 * vertsPerSide + t_2, true);
            dv.setUint32(springIndex * springByteSize + 4, t_1 * vertsPerSide + t_2 + 1, true);
            dv.setFloat32(springIndex * springByteSize + 8, increment, true);
            dv.setUint32(springIndex * springByteSize + 12, t_2 % 2, true);
            springIndex++;

            edges[elemSizeEdges * (t_1 * (vertsPerSide - 1) + t_2) + 2] = t_1 * vertsPerSide + t_2 + 1;
            edges[elemSizeEdges * (t_1 * (vertsPerSide - 1) + t_2) + 3] = (t_1 + 1) * vertsPerSide + t_2;

            dv.setUint32(springIndex * springByteSize + 0, t_1 * vertsPerSide + t_2 + 1, true);
            dv.setUint32(springIndex * springByteSize + 4, (t_1 + 1) * vertsPerSide + t_2, true);
            dv.setFloat32(springIndex * springByteSize + 8, diagDist, true);
            dv.setUint32(springIndex * springByteSize + 12, 4 + t_1 % 2, true);
            springIndex++;

            edges[elemSizeEdges * (t_1 * (vertsPerSide - 1) + t_2) + 4] = (t_1 + 1) * vertsPerSide + t_2;
            edges[elemSizeEdges * (t_1 * (vertsPerSide - 1) + t_2) + 5] = t_1 * vertsPerSide + t_2;

            dv.setUint32(springIndex * springByteSize + 0, (t_1 + 1) * vertsPerSide + t_2, true);
            dv.setUint32(springIndex * springByteSize + 4, t_1 * vertsPerSide + t_2, true);
            dv.setFloat32(springIndex * springByteSize + 8, increment, true);
            dv.setUint32(springIndex * springByteSize + 12, 2 + t_1 % 2, true);
            springIndex++;
        }
    }
    for (let t_2 = 0; t_2 < vertsPerSide - 1; t_2++)
    {   
        edges[mainPassSize + 2 * t_2] = t_2 * vertsPerSide + (vertsPerSide - 1);
        edges[mainPassSize + 2 * t_2 + 1] = (t_2 + 1) * vertsPerSide + (vertsPerSide - 1);
        dv.setUint32(springIndex * springByteSize + 4, t_2 * vertsPerSide + (vertsPerSide - 1), true);
        dv.setUint32(springIndex * springByteSize + 0, (t_2 + 1) * vertsPerSide + (vertsPerSide - 1), true);
        dv.setFloat32(springIndex * springByteSize + 8, increment, true);
        dv.setUint32(springIndex * springByteSize + 12, 2 + t_2 % 2, true);
        springIndex++;
        
        edges[mainPassSize + 2 * (vertsPerSide - 1) + 2 * t_2] = vertsPerSide * vertsPerSide - 1 - t_2;
        edges[mainPassSize + 2 * (vertsPerSide - 1) + 2 * t_2 + 1] = vertsPerSide * vertsPerSide - 2 - t_2;
        dv.setUint32(springIndex * springByteSize + 4, vertsPerSide * vertsPerSide - 1 - t_2, true);
        dv.setUint32(springIndex * springByteSize + 0, vertsPerSide * vertsPerSide - 2 - t_2, true);
        dv.setFloat32(springIndex * springByteSize + 8, increment, true);
        dv.setUint32(springIndex * springByteSize + 12, (vertsPerSide + t_2) % 2, true);
        springIndex++;
    }

    return {
        vertices : verts,
        indices : inds,
        edges: edges,
        rests: rests,
        vertexCount: vertsPerSide*vertsPerSide,
        springsBuffer: springsBuffer,
        springsCount: edgesCount,
        movingVertexIndex: movingVertInd
    }
}

const init = async () => {
    const fov = 90.0 * Math.PI / 180.0;

    // ~~ INITIALIZE ~~ Make sure we can initialize WebGPU
    if (!navigator.gpu) {
        console.error(
        "WebGPU cannot be initialized - navigator.gpu not found"
        );
        return null;
    }
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) {
        console.error("WebGPU cannot be initialized - Adapter not found");
        return null;
    }
    const device = await adapter.requestDevice();
    device.lost.then(() => {
        console.error("WebGPU cannot be initialized - Device has been lost");
        return null;
    });

    const canvas = document.getElementById("canvas-container");
    const context = canvas.getContext("webgpu");
    if (!context) {
        console.error(
        "WebGPU cannot be initialized - Canvas does not support WebGPU"
        );
        return null;
    }

    // ~~ CONFIGURE THE SWAP CHAIN ~~

    const presentationFormat = navigator.gpu.getPreferredCanvasFormat();

    context.configure({
        device,
        format: presentationFormat,
        alphaMode: "opaque"
    });
    
    const clothObject = generateClothObject(11, 5.0);

    const vertexBuffer = device.createBuffer({
        size: clothObject.vertices.byteLength,
        usage: GPUBufferUsage.VERTEX | GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC,
        mappedAtCreation: false,
    });
    device.queue.writeBuffer(vertexBuffer, 0, clothObject.vertices.buffer, clothObject.vertices.byteOffset, clothObject.vertices.byteLength);

    const prevPosBuffer = device.createBuffer({
        size: clothObject.vertices.byteLength,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
        mappedAtCreation: false,
    });
    device.queue.writeBuffer(prevPosBuffer, 0, clothObject.vertices.buffer);
    
    const indexBuffer = device.createBuffer({
        size: clothObject.indices.byteLength,
        usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST,
        mappedAtCreation: true,
    });

    new Uint32Array(indexBuffer.getMappedRange()).set(clothObject.indices);
    indexBuffer.unmap();

    const edgeBuffer = device.createBuffer({
        size: clothObject.edges.byteLength,
        usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST,
        mappedAtCreation: true,
    });

    new Uint32Array(edgeBuffer.getMappedRange()).set(clothObject.edges);
    edgeBuffer.unmap();

    const springsBuffer = device.createBuffer({
        size: clothObject.springsBuffer.byteLength,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC,
    });

    device.queue.writeBuffer(springsBuffer, 0, clothObject.springsBuffer);

    const paramsBuffer = device.createBuffer({
        size: 48,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
        mappedAtCreation: false,
    });

    const numColors = 6;
    const springCountUniforms = new Array(numColors);
    for (let color = 0; color < numColors; color++) {
        springCountUniforms[color] = device.createBuffer({
            size: 8,
            usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
        });
        device.queue.writeBuffer(springCountUniforms[color], 0, new Uint32Array([clothObject.springsCount, color]));
    }
    
    const movingVertexBuffer = device.createBuffer({
        size: 8,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });

    const uniformBufferSize = 176;
    const uniformBuffer = device.createBuffer({
        size: uniformBufferSize,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });

    const vertexBuffersDescriptors = [
        {
            attributes: [
                {
                    shaderLocation: 0,
                    offset: 0,
                    format: "float32x4",
                },
                {
                    shaderLocation: 1,
                    offset: 16,
                    format: "float32x4",
                },
            ],
            arrayStride: 32,
            stepMode: "vertex",
        },
    ];

    const bindUniformGroupLayout = device.createBindGroupLayout({
        entries: [
            {
                binding: 0,
                visibility: GPUShaderStage.VERTEX,
                buffer: { type: "uniform" },
            },
        ],
    });

    const bindUniformGroup = device.createBindGroup({
    layout: bindUniformGroupLayout,
        entries: [
            {
                binding: 0,
                resource: { buffer: uniformBuffer },
            },
        ],
    });

    // ~~ DEFINE BASIC SHADERS ~~
    const shaderCode = document.getElementById("basicShader").textContent;
    const shaderModule = device.createShaderModule({code : shaderCode});

    const shaderCode2 = document.getElementById("shaderWireframe").textContent;
    const shaderWireframe = device.createShaderModule({code : shaderCode2});

    const shaderCode3 = document.getElementById("computeShaderIntegration").textContent;
    const computeShaderIntegration = device.createShaderModule({code : shaderCode3});
    
    const shaderCode4 = document.getElementById("computeShaderConstraints").textContent;
    const computeShaderConstraints = device.createShaderModule({code : shaderCode4});

    const pipelineLayout = device.createPipelineLayout({
        bindGroupLayouts: [bindUniformGroupLayout],
    });

    // ~~ CREATE RENDER PIPELINE ~~
    const pipeline = device.createRenderPipeline({
        layout: pipelineLayout,
        vertex: {
            module: shaderModule,
            entryPoint: "vertex_main",
            buffers: vertexBuffersDescriptors,
        },
        fragment: {
            module: shaderModule,
            entryPoint: "fragment_main",
            targets: [
                {
                    format: presentationFormat,
                },
            ],
        },
        primitive: {
            topology: "triangle-list",
        },
    });

    const linePipeline = device.createRenderPipeline({
        layout: pipelineLayout,
        vertex: {
            module: shaderWireframe,
            entryPoint: 'vertex_main',
            buffers: vertexBuffersDescriptors,
        },
        fragment: {
            module: shaderWireframe,
            entryPoint: 'fragment_main',
            targets: [{ format: presentationFormat }],
        },
        primitive: {
            topology: 'line-list',
        },
    });

    const integrationPipeline = device.createComputePipeline({
        layout: "auto",
        compute: { 
            module: computeShaderIntegration, 
            entryPoint: "integrate",
        }
    });

    const integrateBindGroup = device.createBindGroup({
        layout: integrationPipeline.getBindGroupLayout(0),
        entries: [
            { binding: 0, resource: { buffer: vertexBuffer } },
            { binding: 1, resource: { buffer: prevPosBuffer } },
            { binding: 2, resource: { buffer: paramsBuffer } }
        ]
    });

    const computeBindGroupLayout = device.createBindGroupLayout({
        entries: [
            { binding: 0, visibility: GPUShaderStage.COMPUTE, buffer: { type: "storage" } },
            { binding: 1, visibility: GPUShaderStage.COMPUTE, buffer: { type: "read-only-storage" } },
            { binding: 2, visibility: GPUShaderStage.COMPUTE, buffer: { type: "uniform" } },
            { binding: 3, visibility: GPUShaderStage.COMPUTE, buffer: { type: "uniform" } },
        ],
    });

    const constraintsPipeline = device.createComputePipeline({
        layout: device.createPipelineLayout({bindGroupLayouts: [ computeBindGroupLayout ],}),
        compute:{
            module: computeShaderConstraints,
            entryPoint: "constraints",
        }
    });

    const constraintsBindGroups = new Array(numColors);
    for (let color = 0; color < numColors; color++) {
        constraintsBindGroups[color] = device.createBindGroup({
            layout: constraintsPipeline.getBindGroupLayout(0),
            entries:[
                { binding: 0, resource: { buffer: vertexBuffer } },
                { binding: 1, resource: { buffer: springsBuffer } },
                { binding: 2, resource: { buffer: springCountUniforms[color] } },
                { binding: 3, resource: { buffer: movingVertexBuffer } },
            ]
        })
    }

    const renderPassDescriptor = {
        colorAttachments: [
            {
                clearValue: { r: 0.6, g: 0.6, b: 0.9, a: 1.0 },
                loadOp: "clear",
                storeOp: "store",
            },
        ],
    };
    const projection = new Float32Array(4*4);
    perspectiveLH(fov, canvas.clientWidth/canvas.clientHeight, 0.1, 100.0, projection);
    
    const model = new Float32Array([
        1.0, 0.0, 0.0, 0.0,
        0.0, 1.0, 0.0, 0.0,
        0.0, 0.0, 1.0, 0.0,
        0.0, 0.0, 0.0, 1.0
    ]);
    const eyePos = new Float32Array([0.0, 0.0, -5.0, 1.0]);
    const eyeFront = new Float32Array([0.0, 0.0, 1.0, 0.0]);
    const targetPos = new Float32Array([0.0, 0.0, 0.0, 1.0])
    const upDir = new Float32Array([0.0, 1.0, 0.0, 0.0])
    // const leftDir = new Float32Array([-1.0, 0.0, 0.0, 0.0])
    let prevTime = performance.now() / 1000;
    let yaw = 0.5 * Math.PI;
    let pitch = 0.0;

    let accumulator = 0.0;
    const physicsUpdateFreq = 1/60;

    const uniformParams = new Float32Array([0.0, 0.0, -9.81, 0.0, 0.1, clothObject.vertexCount]);
    let check = true;

    function processInputs(dt)
    {
        const cameraSpeed = 2.5 * dt;            
        if(input.w) eyePos.set([eyePos[0] + cameraSpeed * eyeFront[0], eyePos[1] + cameraSpeed * eyeFront[1], eyePos[2] + cameraSpeed * eyeFront[2], 1.0]);
        if(input.s) eyePos.set([eyePos[0] - cameraSpeed * eyeFront[0], eyePos[1] - cameraSpeed * eyeFront[1], eyePos[2] - cameraSpeed * eyeFront[2], 1.0]);
        if(input.a)
        {
            const sideVec = normalize(cross(eyeFront, upDir));
            sideVec[0] *= cameraSpeed; sideVec[1] *= cameraSpeed; sideVec[2] *= cameraSpeed;
            eyePos[0] += sideVec[0]; eyePos[1] += sideVec[1]; eyePos[2] += sideVec[2];
        } 
        if(input.d)
        {
            const sideVec = normalize(cross(eyeFront, upDir));
            sideVec[0] *= cameraSpeed; sideVec[1] *= cameraSpeed; sideVec[2] *= cameraSpeed;
            eyePos[0] -= sideVec[0]; eyePos[1] -= sideVec[1]; eyePos[2] -= sideVec[2];
        } 
        if(input.space) eyePos.set([eyePos[0] + cameraSpeed * upDir[0], eyePos[1] + cameraSpeed * upDir[1], eyePos[2] + cameraSpeed * upDir[2], 1.0]);
        if(input.shift) eyePos.set([eyePos[0] - cameraSpeed * upDir[0], eyePos[1] - cameraSpeed * upDir[1], eyePos[2] - cameraSpeed * upDir[2], 1.0]);
        if(input.mouse.left)
        {
            const sensitivity = 0.002;
            let dx = input.mouse.dx * sensitivity;
            let dy = input.mouse.dy * sensitivity;
            yaw -= dx;
            pitch -= dy;
            const angle = 1.55334303;
            if (pitch > angle)
                pitch = angle;
            if (pitch < -angle)
                pitch = -angle;

            eyeFront[0] = Math.cos(yaw) * Math.cos(pitch);
            eyeFront[1] = Math.sin(pitch);
            eyeFront[2] = Math.sin(yaw) * Math.cos(pitch);
            eyeFront[3] = 0.0;

            input.mouse.dx = 0.0;
            input.mouse.dy = 0.0;
            // mouse
        }
        
    }

    // ~~ Define render loop ~~
    function frame() {

        const currentTime = performance.now() / 1000;
        const deltaTime = currentTime - prevTime;
        prevTime = currentTime;
        
        processInputs(deltaTime);
        
        canvas.width  = window.innerWidth;
        canvas.height = window.innerHeight;

        perspectiveLH(fov, canvas.clientWidth/canvas.clientHeight, 0.1, 100.0, projection);
        targetPos[0] = eyePos[0]+eyeFront[0];
        targetPos[1] = eyePos[1]+eyeFront[1];
        targetPos[2] = eyePos[2]+eyeFront[2];
        targetPos[3] = 1.0;

        const uniformData = new Float32Array(176 / 4);
        uniformData.set(model, 0);
        uniformData.set(eyePos, 16);
        uniformData.set(targetPos, 20);
        uniformData.set(upDir, 24);
        uniformData.set(projection, 28);
        
        device.queue.writeBuffer(uniformBuffer, 0, uniformData.buffer);
        const commandEncoder = device.createCommandEncoder();
        renderPassDescriptor.colorAttachments[0].view = context
            .getCurrentTexture()
            .createView();
            
        const paramsArray = new ArrayBuffer(48);
        const dv = new DataView(paramsArray);
        const checkBox =  document.getElementById("gravity-check").checked;
        
        dv.setFloat32(0, deltaTime, true);
        dv.setFloat32(16, 0.0, true);
        dv.setFloat32(20, checkBox * -9.81, true);     
        dv.setFloat32(24, 0.0, true);      
        dv.setFloat32(32, 0.3, true);
        dv.setUint32(36, clothObject.vertexCount, true);

        const perFrameParamsArray = new ArrayBuffer(8);
        const dv2 = new DataView(perFrameParamsArray);
        dv2.setUint32(0, clothObject.movingVertexIndex, true);
        const speed = 6;
        const distScalar = 0.6;
        const newPosY = distScalar * Math.sin(speed * currentTime) - 1;
        dv2.setFloat32(4, newPosY, true);

        device.queue.writeBuffer(paramsBuffer, 0, paramsArray);
        device.queue.writeBuffer(movingVertexBuffer, 0, perFrameParamsArray);
        
        {
            const computePass = commandEncoder.beginComputePass();
            computePass.setPipeline(integrationPipeline);
            computePass.setBindGroup(0, integrateBindGroup);
            computePass.dispatchWorkgroups(Math.ceil(clothObject.vertexCount / 64));
            computePass.end();
        }
        const constraintsIterations = 5;
        {
            const computePass = commandEncoder.beginComputePass();
            computePass.setPipeline(constraintsPipeline);
            
            for(let k = 0; k < constraintsIterations; k++)
            {
                for (let color = 0; color < numColors; color++)
                {
                    computePass.setBindGroup(0, constraintsBindGroups[color]);
                    computePass.dispatchWorkgroups(Math.ceil(clothObject.springsCount / 64));
                }
            }
            computePass.end();
        }

        const readBuffer = device.createBuffer({
            size: clothObject.springsBuffer.byteLength,
            usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
        });

        commandEncoder.copyBufferToBuffer(
            springsBuffer,
            0,
            readBuffer,
            0,
            clothObject.springsBuffer.byteLength
        );

        const passEncoder = commandEncoder.beginRenderPass(renderPassDescriptor);

        passEncoder.setBindGroup(0, bindUniformGroup);
        passEncoder.setPipeline(pipeline);
        passEncoder.setVertexBuffer(0, vertexBuffer);
        passEncoder.setIndexBuffer(indexBuffer, "uint32");
        passEncoder.drawIndexed(clothObject.indices.length);

        passEncoder.setPipeline(linePipeline);
        passEncoder.setVertexBuffer(0, vertexBuffer);
        passEncoder.setIndexBuffer(edgeBuffer, 'uint32');
        passEncoder.drawIndexed(clothObject.edges.length);

        passEncoder.end();
        
        device.queue.submit([commandEncoder.finish()]);
        // debug springs
        // if(check){
        //     readBuffer.mapAsync(GPUMapMode.READ).then(() => {
        //         const arrayBuffer = readBuffer.getMappedRange();
        //         const dv = new DataView(arrayBuffer);
        //         const arr = [];
        //         for (let t = 0; t < clothObject.springsCount; t++)
        //         {
        //             arr.push([dv.getInt32(t * 16 + 0, true), dv.getInt32(t * 16 + 4, true), dv.getFloat32(t * 16 + 8, true), dv.getInt32(t * 16 + 12, true)])
        //         }
        //         console.log(arr);
        //         readBuffer.unmap();
        //     });
        //     check = false;
        // }
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
};

init();

const input = {
    w: false,
    a: false,
    s: false,
    d: false,
    shift: false,
    space: false,
    mouse: {
        x: 0,
        y: 0,
        dx: 0,
        dy: 0,
        left: false
    }
};

window.addEventListener("keydown", e => {
    switch (e.code) {
        case "KeyW": input.w = true; break;
        case "KeyA": input.a = true; break;
        case "KeyS": input.s = true; break;
        case "KeyD": input.d = true; break;
        case "ShiftLeft":
        case "ShiftRight": input.shift = true; break;
        case "Space": input.space = true; break;
    }
});

window.addEventListener("keyup", e => {
    switch (e.code) {
        case "KeyW": input.w = false; break;
        case "KeyA": input.a = false; break;
        case "KeyS": input.s = false; break;
        case "KeyD": input.d = false; break;
        case "ShiftLeft":
        case "ShiftRight": input.shift = false; break;
        case "Space": input.space = false; break;
    }
});

window.addEventListener("mousemove", e => {
    const prevX = input.mouse.x;
    const prevY = input.mouse.y;
    input.mouse.x = e.clientX;
    input.mouse.y = e.clientY;
    input.mouse.dx = input.mouse.x - prevX;
    input.mouse.dy = input.mouse.y - prevY;
});

window.addEventListener("mousedown", e => {
    if (e.button === 0) input.mouse.left = true;
});

window.addEventListener("mouseup", e => {
    if (e.button === 0) input.mouse.left = false;
});

function cross(a, b)
{
    return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
}
function normalize(vec)
{
    const R = Math.sqrt(vec[0]*vec[0] + vec[1]*vec[1] + vec[2]*vec[2]);
    return [vec[0]/R, vec[1]/R, vec[2]/R]
}